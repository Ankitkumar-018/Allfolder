"""
Backtester for trading strategies.
Supports swing trading and long-term delivery modes, plus a 'both' mode where
capital is split 50/50 between the two sleeves.
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Optional
from src.risk_manager import position_size, calculate_max_drawdown
from src.indicators import sma, ema, rsi, atr, momentum_12_1, volatility


class Backtester:
    """
    Event-driven backtester. Iterates day-by-day, calls strategy logic to
    open/close positions, tracks equity, transaction costs, and metrics.

    Strategy modes:
      - 'swing':    short-term technical signals, max 5 positions, 30-day max hold
      - 'longterm': monthly rebalance into top-N stocks by composite score
      - 'both':     run both sleeves with capital split 50/50

    Cost model: ``transaction_cost_pct`` applied on each side of each trade.
    """

    def __init__(
        self,
        price_data: Dict[str, pd.DataFrame],
        strategy_config: Dict,
        initial_capital: float = 100000,
        transaction_cost_pct: float = 0.0015,
        benchmark_data: Optional[pd.DataFrame] = None,
        max_swing_positions: int = 5,
        max_longterm_positions: int = 8,
        risk_per_trade: float = 0.02,
    ):
        self.price_data = price_data
        self.strategy_type = strategy_config.get('type', 'both')
        self.initial_capital = initial_capital
        self.transaction_cost_pct = transaction_cost_pct
        self.benchmark_data = benchmark_data
        self.max_swing_positions = max_swing_positions
        self.max_longterm_positions = max_longterm_positions
        self.risk_per_trade = risk_per_trade

        # Pre-compute indicators once per ticker (massive speedup)
        self._precomputed = {}
        for ticker, df in price_data.items():
            if len(df) < 220:
                continue
            # Defensive: dedupe index, sort
            df = df[~df.index.duplicated(keep='last')].sort_index()
            ind = pd.DataFrame(index=df.index)
            ind['Close'] = df['Close']
            ind['High'] = df['High']
            ind['Low'] = df['Low']
            ind['Volume'] = df['Volume']
            ind['ema_20'] = ema(df['Close'], 20)
            ind['ema_50'] = ema(df['Close'], 50)
            ind['sma_50'] = sma(df['Close'], 50)
            ind['sma_200'] = sma(df['Close'], 200)
            ind['rsi_14'] = rsi(df['Close'], 14)
            ind['atr_14'] = atr(df, 14)
            ind['vol_avg_20'] = df['Volume'].rolling(20).mean()
            ind['mom_12_1'] = momentum_12_1(df['Close'])
            ind['vol_20'] = volatility(df['Close'], 20)
            self._precomputed[ticker] = ind

        # Pre-compute benchmark trend for risk-off rule
        if benchmark_data is not None and len(benchmark_data) > 200:
            self._bench_close = benchmark_data['Close']
            self._bench_sma200 = sma(benchmark_data['Close'], 200)
        else:
            self._bench_close = None
            self._bench_sma200 = None

        # Date axis = union of all ticker dates, sorted
        all_dates = set()
        for df in self._precomputed.values():
            all_dates.update(df.index)
        self.dates = sorted(all_dates)

        # State
        self.cash_swing = initial_capital * (0.5 if self.strategy_type == 'both' else
                                              (1.0 if self.strategy_type == 'swing' else 0.0))
        self.cash_long = initial_capital * (0.5 if self.strategy_type == 'both' else
                                             (1.0 if self.strategy_type == 'longterm' else 0.0))
        self.swing_positions: Dict[str, Dict] = {}    # ticker -> position
        self.long_positions: Dict[str, Dict] = {}     # ticker -> position
        self.trades: List[Dict] = []
        self.equity_curve: List[Dict] = []
        self._last_rebalance_month = None

    # ------------------------------------------------------------------
    # Public entry point
    # ------------------------------------------------------------------
    def run(self) -> Dict:
        for current_date in self.dates:
            self._process_day(current_date)
            equity = self._mark_to_market(current_date)
            self.equity_curve.append({
                'date': current_date,
                'equity': equity,
                'cash_swing': self.cash_swing,
                'cash_long': self.cash_long,
                'n_positions': len(self.swing_positions) + len(self.long_positions),
            })

        df_eq = pd.DataFrame(self.equity_curve).set_index('date')
        df_tr = pd.DataFrame(self.trades) if self.trades else pd.DataFrame()
        metrics = self._calculate_metrics(df_eq['equity'], df_tr)
        return {
            'equity_curve': df_eq['equity'],
            'equity_curve_full': df_eq,
            'trades': df_tr,
            'metrics': metrics,
        }

    # ------------------------------------------------------------------
    # Day processor
    # ------------------------------------------------------------------
    def _process_day(self, date: pd.Timestamp):
        # 1. Process exits and entries for the SWING sleeve
        if self.strategy_type in ('swing', 'both'):
            self._swing_step(date)

        # 2. Process LONG-TERM rebalance (monthly)
        if self.strategy_type in ('longterm', 'both'):
            self._longterm_step(date)

    # ------------------------------------------------------------------
    # Swing sleeve
    # ------------------------------------------------------------------
    def _swing_step(self, date: pd.Timestamp):
        # --- Exits first ---
        to_close = []
        for ticker, pos in self.swing_positions.items():
            ind = self._precomputed.get(ticker)
            if ind is None or date not in ind.index:
                continue
            row = ind.loc[date]
            close = row['Close']

            # Stop loss
            if close <= pos['stop_loss']:
                self._close_swing(ticker, close, date, 'STOP_HIT')
                to_close.append(ticker)
                continue
            # Target hit
            if close >= pos['target']:
                self._close_swing(ticker, close, date, 'TARGET_HIT')
                to_close.append(ticker)
                continue
            # Trend reversal exit
            if close < row['ema_20'] and row['rsi_14'] < 50:
                self._close_swing(ticker, close, date, 'TREND_EXIT')
                to_close.append(ticker)
                continue
            # Time exit
            if (date - pos['entry_date']).days >= 30:
                self._close_swing(ticker, close, date, 'TIME_EXIT')
                to_close.append(ticker)

        for t in to_close:
            self.swing_positions.pop(t, None)

        # --- Entries (only if slot available) ---
        slots = self.max_swing_positions - len(self.swing_positions)
        if slots <= 0:
            return

        candidates = []
        for ticker, ind in self._precomputed.items():
            if ticker in self.swing_positions:
                continue
            if date not in ind.index:
                continue
            row = ind.loc[date]
            if pd.isna(row['ema_20']) or pd.isna(row['sma_200']) or pd.isna(row['atr_14']):
                continue

            close = row['Close']
            # BUY conditions
            cond_trend = row['ema_20'] > row['ema_50']
            cond_rsi = 50 <= row['rsi_14'] <= 70
            cond_long_trend = close > row['sma_200']
            cond_volume = row['Volume'] > 1.2 * row['vol_avg_20'] if not pd.isna(row['vol_avg_20']) else False

            if cond_trend and cond_rsi and cond_long_trend and cond_volume:
                # Score = how strong the momentum is (use rsi distance from 50 + relative volume)
                score = (row['rsi_14'] - 50) + min(row['Volume'] / row['vol_avg_20'], 3)
                candidates.append((score, ticker, close, row['atr_14']))

        # Take top `slots` candidates
        candidates.sort(reverse=True)
        for _, ticker, entry, atr_val in candidates[:slots]:
            stop_loss = max(entry - 2 * atr_val, entry * 0.93)  # cap at 7% SL
            target = entry + 3 * atr_val
            qty = position_size(self.cash_swing + sum(p['qty']*p['entry'] for p in self.swing_positions.values()),
                                entry, stop_loss, self.risk_per_trade)
            cost = qty * entry * (1 + self.transaction_cost_pct)
            if qty <= 0 or cost > self.cash_swing:
                # Can't afford - try smaller (cash-fit)
                affordable = int(self.cash_swing / (entry * (1 + self.transaction_cost_pct)))
                qty = affordable
                if qty <= 0:
                    continue
                cost = qty * entry * (1 + self.transaction_cost_pct)
            self.cash_swing -= cost
            self.swing_positions[ticker] = {
                'qty': qty,
                'entry': entry,
                'entry_date': date,
                'stop_loss': stop_loss,
                'target': target,
            }

    def _close_swing(self, ticker: str, exit_price: float, exit_date: pd.Timestamp, reason: str):
        pos = self.swing_positions[ticker]
        proceeds = pos['qty'] * exit_price * (1 - self.transaction_cost_pct)
        cost_basis = pos['qty'] * pos['entry'] * (1 + self.transaction_cost_pct)
        net_pnl = proceeds - cost_basis
        self.cash_swing += proceeds
        self.trades.append({
            'sleeve': 'swing',
            'ticker': ticker,
            'entry_date': pos['entry_date'],
            'entry_price': pos['entry'],
            'exit_date': exit_date,
            'exit_price': exit_price,
            'quantity': pos['qty'],
            'gross_pnl': (exit_price - pos['entry']) * pos['qty'],
            'net_pnl': net_pnl,
            'return_pct': (exit_price / pos['entry'] - 1) * 100,
            'reason': reason,
            'days_held': (exit_date - pos['entry_date']).days,
        })

    # ------------------------------------------------------------------
    # Long-term sleeve
    # ------------------------------------------------------------------
    def _longterm_step(self, date: pd.Timestamp):
        # Rebalance once a month (on first trading day we observe a new month)
        month_key = (date.year, date.month)
        if self._last_rebalance_month == month_key:
            return
        self._last_rebalance_month = month_key

        # Risk-off check: hold cash if Nifty < 200 DMA
        risk_off = False
        if self._bench_close is not None and date in self._bench_close.index:
            try:
                if self._bench_close.loc[date] < self._bench_sma200.loc[date]:
                    risk_off = True
            except KeyError:
                pass

        if risk_off:
            target_portfolio = []
        else:
            target_portfolio = self._rank_longterm(date, top_n=self.max_longterm_positions)

        target_set = set(target_portfolio)

        # Sell positions no longer in target
        for ticker in list(self.long_positions.keys()):
            if ticker not in target_set:
                ind = self._precomputed.get(ticker)
                if ind is not None and date in ind.index:
                    price = ind.loc[date, 'Close']
                else:
                    price = self.long_positions[ticker]['entry']
                self._close_long(ticker, price, date, 'REBALANCE_SELL')
                self.long_positions.pop(ticker, None)

        # Buy new tickers (equal weight)
        if not target_set:
            return

        # Total long sleeve value = cash + current positions
        total_long_value = self.cash_long
        for t, p in self.long_positions.items():
            ind = self._precomputed.get(t)
            if ind is not None and date in ind.index:
                total_long_value += p['qty'] * ind.loc[date, 'Close']

        target_per_pos = total_long_value / len(target_set)

        for ticker in target_portfolio:
            if ticker in self.long_positions:
                continue  # already held; no rebalancing of weights for simplicity
            ind = self._precomputed.get(ticker)
            if ind is None or date not in ind.index:
                continue
            price = ind.loc[date, 'Close']
            qty = int(target_per_pos / (price * (1 + self.transaction_cost_pct)))
            if qty <= 0:
                continue
            cost = qty * price * (1 + self.transaction_cost_pct)
            if cost > self.cash_long:
                qty = int(self.cash_long / (price * (1 + self.transaction_cost_pct)))
                if qty <= 0:
                    continue
                cost = qty * price * (1 + self.transaction_cost_pct)
            self.cash_long -= cost
            self.long_positions[ticker] = {
                'qty': qty,
                'entry': price,
                'entry_date': date,
            }

    def _rank_longterm(self, date: pd.Timestamp, top_n: int) -> List[str]:
        scores = []
        for ticker, ind in self._precomputed.items():
            if date not in ind.index:
                continue
            row = ind.loc[date]
            close = row['Close']
            if pd.isna(row['sma_200']) or pd.isna(row['mom_12_1']):
                continue
            # Trend filter
            if close < row['sma_200'] or row['sma_50'] < row['sma_200']:
                continue
            mom = row['mom_12_1']
            vol = row['vol_20']
            vol_score = (0.5 / vol) if (not pd.isna(vol) and vol > 0) else 1.0
            vol_score = min(vol_score, 2.0)

            # Relative strength vs benchmark (6m)
            rs = 0.0
            if self._bench_close is not None and date in self._bench_close.index:
                idx_b = self._bench_close.index.get_loc(date)
                if idx_b >= 126:
                    bench_6m = self._bench_close.iloc[idx_b] / self._bench_close.iloc[idx_b - 126] - 1
                    idx_s = ind.index.get_loc(date)
                    if idx_s >= 126:
                        stock_6m = ind['Close'].iloc[idx_s] / ind['Close'].iloc[idx_s - 126] - 1
                        if abs(bench_6m) > 1e-6:
                            rs = stock_6m - bench_6m  # absolute outperformance is more stable than ratio

            composite = 0.6 * mom + 0.2 * (vol_score - 1.0) + 0.2 * rs
            scores.append((composite, ticker))

        scores.sort(reverse=True)
        return [t for _, t in scores[:top_n]]

    def _close_long(self, ticker: str, exit_price: float, exit_date: pd.Timestamp, reason: str):
        pos = self.long_positions[ticker]
        proceeds = pos['qty'] * exit_price * (1 - self.transaction_cost_pct)
        cost_basis = pos['qty'] * pos['entry'] * (1 + self.transaction_cost_pct)
        net_pnl = proceeds - cost_basis
        self.cash_long += proceeds
        self.trades.append({
            'sleeve': 'longterm',
            'ticker': ticker,
            'entry_date': pos['entry_date'],
            'entry_price': pos['entry'],
            'exit_date': exit_date,
            'exit_price': exit_price,
            'quantity': pos['qty'],
            'gross_pnl': (exit_price - pos['entry']) * pos['qty'],
            'net_pnl': net_pnl,
            'return_pct': (exit_price / pos['entry'] - 1) * 100,
            'reason': reason,
            'days_held': (exit_date - pos['entry_date']).days,
        })

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------
    def _mark_to_market(self, date: pd.Timestamp) -> float:
        equity = self.cash_swing + self.cash_long
        for t, p in self.swing_positions.items():
            ind = self._precomputed.get(t)
            if ind is not None and date in ind.index:
                equity += p['qty'] * ind.loc[date, 'Close']
            else:
                equity += p['qty'] * p['entry']
        for t, p in self.long_positions.items():
            ind = self._precomputed.get(t)
            if ind is not None and date in ind.index:
                equity += p['qty'] * ind.loc[date, 'Close']
            else:
                equity += p['qty'] * p['entry']
        return equity

    def _calculate_metrics(self, equity_curve: pd.Series, trades_df: pd.DataFrame) -> Dict[str, float]:
        if len(equity_curve) < 2:
            return {}
        start_val = equity_curve.iloc[0]
        end_val = equity_curve.iloc[-1]
        n_years = max(len(equity_curve) / 252, 1e-6)
        cagr = (end_val / start_val) ** (1 / n_years) - 1

        rets = equity_curve.pct_change().dropna()
        ann_vol = rets.std() * np.sqrt(252) if len(rets) > 1 else 0.0

        rf_daily = 0.06 / 252
        excess = rets - rf_daily
        sharpe = (excess.mean() / excess.std() * np.sqrt(252)) if excess.std() > 0 else 0.0
        downside = rets[rets < 0]
        sortino = (excess.mean() / downside.std() * np.sqrt(252)) if (len(downside) > 1 and downside.std() > 0) else 0.0
        max_dd = calculate_max_drawdown(equity_curve)

        n_trades = len(trades_df)
        if n_trades > 0 and 'net_pnl' in trades_df.columns:
            wins = trades_df[trades_df['net_pnl'] > 0]
            losses = trades_df[trades_df['net_pnl'] < 0]
            n_win = len(wins)
            win_rate = n_win / n_trades
            avg_win = wins['net_pnl'].mean() if n_win > 0 else 0.0
            avg_loss = losses['net_pnl'].mean() if len(losses) > 0 else 0.0
            gross_win = wins['net_pnl'].sum() if n_win > 0 else 0.0
            gross_loss = abs(losses['net_pnl'].sum()) if len(losses) > 0 else 0.0
            profit_factor = (gross_win / gross_loss) if gross_loss > 0 else 0.0
        else:
            n_win = 0
            win_rate = avg_win = avg_loss = profit_factor = 0.0

        return {
            'total_return_pct': (end_val / start_val - 1) * 100,
            'cagr': cagr * 100,
            'annual_volatility': ann_vol * 100,
            'sharpe_ratio': sharpe,
            'sortino_ratio': sortino,
            'max_drawdown': max_dd * 100,
            'total_trades': n_trades,
            'winning_trades': n_win,
            'win_rate': win_rate * 100,
            'avg_win': avg_win,
            'avg_loss': avg_loss,
            'profit_factor': profit_factor,
            'final_equity': end_val,
        }
