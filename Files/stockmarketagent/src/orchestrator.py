"""The main committee loop: each cycle, pull data for the whole watchlist,
run the local tool layer, ask Gemini to play the six analysts + critic for
every ticker, fold that into the directional-confidence consensus, act on
the portfolio, log everything, and update agent trust from the previous
cycle's predictions before starting the next one."""

from __future__ import annotations

import logging
import time
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from . import data_feed, storage
from .agents import consensus as consensus_engine
from .agents import gemini_client
from .config import Config
from .portfolio import Portfolio
from .tools import fundamental as fundamental_tool
from .tools import opportunity as opportunity_tool
from .tools import risk as risk_tool
from .tools import sentiment as sentiment_tool
from .tools import technical as technical_tool
from .tools.forecast import simple_forecast

logger = logging.getLogger(__name__)
IST = ZoneInfo("Asia/Kolkata")


class Session:
    def __init__(self, config: Config, fast: bool = False, max_cycles: int | None = None):
        self.config = config
        self.fast = fast
        self.max_cycles = max_cycles
        storage.init_db(config.db_path)
        self.portfolio = Portfolio(config.starting_capital, config.leverage, config)
        self.session_id: int | None = None
        self.pending_predictions: dict[str, dict] = {}
        self.fundamentals_cache: dict[str, dict] = {}

    # ---- lifecycle ----------------------------------------------------

    def run(self) -> int:
        start_ts = datetime.now(IST)
        self.session_id = storage.start_session(
            self.config.db_path, self.config.starting_capital, self.config.leverage,
            start_ts.isoformat(),
        )
        logger.info("session %s started at %s", self.session_id, start_ts)

        cycle = 0
        end_time = start_ts + timedelta(hours=self.config.session_hours)
        cutoff_hh, cutoff_mm = (int(x) for x in self.config.market_close_cutoff.split(":"))

        while True:
            now = datetime.now(IST)
            cutoff = now.replace(hour=cutoff_hh, minute=cutoff_mm, second=0, microsecond=0)
            hard_stop = now >= end_time or now >= cutoff
            if hard_stop or (self.max_cycles is not None and cycle >= self.max_cycles):
                break
            try:
                self.run_cycle(cycle, now, allow_new_positions=now < cutoff)
            except Exception:
                logger.exception("cycle %s failed, continuing to next cycle", cycle)
            cycle += 1
            if not self.fast:
                time.sleep(self.config.cycle_minutes * 60)

        self._finalize(cycle)
        storage.end_session(self.config.db_path, self.session_id, datetime.now(IST).isoformat())
        logger.info("session %s ended", self.session_id)
        return self.session_id

    def _finalize(self, cycle: int) -> None:
        prices = self._safe_latest_prices(self.config.watchlist)
        closes = self.portfolio.close_all(prices, datetime.now(IST).isoformat(), cycle)
        for c in closes:
            storage.log_trade(
                self.config.db_path, self.session_id, cycle, datetime.now(IST).isoformat(),
                c["ticker"], c["action"], c["quantity"], c["price"], c["cost"],
                c["cash_after"], None, c["realized_pnl"],
            )
        total_value, snapshot = self.portfolio.mark_to_market(prices)
        storage.log_portfolio_snapshot(
            self.config.db_path, self.session_id, cycle, datetime.now(IST).isoformat(),
            self.portfolio.cash, snapshot, total_value,
        )

    # ---- per-cycle logic ------------------------------------------------

    def run_cycle(self, cycle: int, now: datetime, allow_new_positions: bool = True) -> None:
        ts = now.isoformat()
        logger.info("cycle %s: fetching price history for %d tickers", cycle, len(self.config.watchlist))
        histories = {}
        for ticker in self.config.watchlist:
            try:
                histories[ticker] = data_feed.get_intraday_history(ticker)
            except Exception as exc:
                logger.warning("skipping %s this cycle: %s", ticker, exc)

        if not histories:
            logger.warning("no market data available this cycle, skipping")
            return

        try:
            index_history = data_feed.get_intraday_history(self.config.index_ticker)
        except Exception:
            index_history = None

        latest_prices = {t: float(df["Close"].iloc[-1]) for t, df in histories.items()}
        for t, price in latest_prices.items():
            storage.log_price(self.config.db_path, self.session_id, cycle, ts, t, price)

        self._score_predictions_and_update_trust(latest_prices)

        logger.info("cycle %s: fetching news", cycle)
        news_items = data_feed.fetch_news(self.config.news_feeds)
        macro_context = self._build_macro_context(index_history, news_items)
        trust_map = storage.get_trust_map(self.config.db_path, self.config.analyst_names, self.config.default_trust)

        momentum_scores = {}
        consensus_by_ticker = {}
        for ticker, df in histories.items():
            tool_bundle = self._build_tool_bundle(ticker, df, index_history, news_items)
            momentum_scores[ticker] = tool_bundle["opportunity"]["direction"] + tool_bundle["technical"]["signal_direction"]

        alternatives = opportunity_tool.rank_watchlist(momentum_scores, top_n=3)

        for i, (ticker, df) in enumerate(histories.items(), start=1):
            logger.info("cycle %s: consulting committee on %s (%d/%d)", cycle, ticker, i, len(histories))
            tool_bundle = self._build_tool_bundle(ticker, df, index_history, news_items)
            held = self.portfolio.has_position(ticker)
            current_position = None
            if held:
                pos = self.portfolio.positions[ticker]
                current_position = {"quantity": pos.quantity, "avg_price": pos.avg_price}

            committee = gemini_client.call_committee(
                ticker, tool_bundle, macro_context, [a for a in alternatives if a != ticker],
                current_position, self.config.gemini_model,
            )

            for agent_name, verdict in committee["analysts"].items():
                storage.log_agent_call(self.config.db_path, self.session_id, cycle, ts, ticker, agent_name, verdict)
            storage.log_critic_note(self.config.db_path, self.session_id, cycle, ts, ticker, committee["critic"])

            result = consensus_engine.compute_consensus(
                committee["analysts"], committee["critic"], trust_map,
                self.config.base_relevance, tool_bundle["risk"], self.config, held,
            )
            result["alternatives"] = alternatives
            decision_id = storage.log_consensus(self.config.db_path, self.session_id, cycle, ts, ticker, result)
            consensus_by_ticker[ticker] = {**result, "decision_id": decision_id}
            logger.info("cycle %s: %s -> %s (directional_confidence=%.2f)",
                        cycle, ticker, result["verdict_action"], result["directional_confidence"])

            self.pending_predictions[ticker] = {
                "cycle": cycle, "price": latest_prices[ticker],
                "agents": {name: v["direction"] for name, v in committee["analysts"].items()},
            }

        self._act_on_consensus(consensus_by_ticker, latest_prices, ts, cycle, allow_new_positions)

        total_value, snapshot = self.portfolio.mark_to_market(latest_prices)
        storage.log_portfolio_snapshot(self.config.db_path, self.session_id, cycle, ts,
                                        self.portfolio.cash, snapshot, total_value)
        logger.info("cycle %s done: equity=%.2f positions=%s", cycle, total_value, list(self.portfolio.positions))

    # ---- helpers --------------------------------------------------------

    def _build_tool_bundle(self, ticker: str, df, index_history, news_items) -> dict:
        if ticker not in self.fundamentals_cache:
            snap = data_feed.get_fundamental_snapshot(ticker)
            snap["last_close"] = float(df["Close"].iloc[-1])
            self.fundamentals_cache[ticker] = snap

        technical = technical_tool.compute_technical_signals(df)
        technical["forecast"] = simple_forecast(df)
        sentiment = sentiment_tool.analyze_headlines(data_feed.filter_news_for_ticker(news_items, ticker))
        risk = risk_tool.compute_risk_metrics(df, self.config.leverage)
        fundamental = fundamental_tool.score_fundamentals(self.fundamentals_cache[ticker])
        opportunity = (opportunity_tool.relative_strength(df, index_history)
                       if index_history is not None else {"direction": 0.0, "label": "unknown"})
        return {
            "technical": technical, "fundamental": fundamental,
            "sentiment": sentiment, "risk": risk, "opportunity": opportunity,
        }

    def _build_macro_context(self, index_history, news_items) -> dict:
        if index_history is None:
            index_trend = {}
        else:
            index_trend = technical_tool.compute_technical_signals(index_history)
        macro_news = [n for n in news_items if not any(
            data_feed.filter_news_for_ticker([n], t) for t in self.config.watchlist)]
        macro_sentiment = sentiment_tool.analyze_headlines(macro_news[:20])
        return {"index_trend": index_trend, "market_sentiment": macro_sentiment}

    def _act_on_consensus(self, consensus_by_ticker: dict, prices: dict, ts: str, cycle: int,
                           allow_new_positions: bool) -> None:
        # 1. close positions the committee wants to exit
        for ticker in list(self.portfolio.positions.keys()):
            cons = consensus_by_ticker.get(ticker)
            if cons and cons["verdict_action"] == "SELL":
                self._execute(ticker, "SELL", prices[ticker], ts, cycle, cons["decision_id"])

        if not allow_new_positions:
            return

        # 2. switch: a held position is mediocre but a non-held candidate is much stronger
        for ticker in list(self.portfolio.positions.keys()):
            held_cons = consensus_by_ticker.get(ticker)
            if held_cons is None:
                continue
            candidates = [
                (t, c) for t, c in consensus_by_ticker.items()
                if not self.portfolio.has_position(t) and c["verdict_action"] == "BUY"
            ]
            if not candidates:
                continue
            best_ticker, best_cons = max(candidates, key=lambda tc: tc[1]["directional_confidence"])
            if best_cons["directional_confidence"] - held_cons["directional_confidence"] > self.config.switch_margin:
                self._execute(ticker, "SELL", prices[ticker], ts, cycle, held_cons["decision_id"])
                self._execute(best_ticker, "BUY", prices[best_ticker], ts, cycle, best_cons["decision_id"])

        # 3. open new positions for remaining BUY signals, strongest first
        buy_candidates = sorted(
            [(t, c) for t, c in consensus_by_ticker.items()
             if not self.portfolio.has_position(t) and c["verdict_action"] == "BUY"],
            key=lambda tc: tc[1]["directional_confidence"], reverse=True,
        )
        for ticker, cons in buy_candidates:
            if self.portfolio.open_slots() <= 0:
                break
            self._execute(ticker, "BUY", prices[ticker], ts, cycle, cons["decision_id"])

    def _execute(self, ticker: str, action: str, price: float, ts: str, cycle: int, decision_id: int) -> None:
        result = self.portfolio.buy(ticker, price, ts, cycle) if action == "BUY" \
            else self.portfolio.sell(ticker, price, ts, cycle)
        if result is None:
            return
        storage.log_trade(
            self.config.db_path, self.session_id, cycle, ts, ticker, result["action"],
            result["quantity"], result["price"], result["cost"], result["cash_after"],
            decision_id, result["realized_pnl"],
        )

    def _score_predictions_and_update_trust(self, latest_prices: dict[str, float]) -> None:
        for ticker, pred in self.pending_predictions.items():
            new_price = latest_prices.get(ticker)
            if new_price is None:
                continue
            actual_direction = 1 if new_price > pred["price"] else (-1 if new_price < pred["price"] else 0)
            if actual_direction == 0:
                continue
            for agent_name, predicted_direction in pred["agents"].items():
                if abs(predicted_direction) < 0.1:
                    continue  # agent called it neutral, nothing to score
                was_correct = (1 if predicted_direction > 0 else -1) == actual_direction
                storage.update_agent_reliability(
                    self.config.db_path, agent_name, was_correct,
                    self.config.trust_learning_rate, self.config.trust_floor, self.config.trust_ceiling,
                )
        self.pending_predictions = {}

    def _safe_latest_prices(self, watchlist: list[str]) -> dict[str, float]:
        prices = {}
        for ticker in watchlist:
            try:
                price, _ = data_feed.get_latest_bar(ticker)
                prices[ticker] = price
            except Exception:
                if ticker in self.portfolio.positions:
                    prices[ticker] = self.portfolio.positions[ticker].avg_price
        return prices
