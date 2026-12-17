"""Virtual portfolio: ₹ cash, 1:2 leverage, long-only intraday positions
(no shorting — SELL only closes an existing long, it doesn't open a short).
Costs are charged on every fill so end-of-session P&L is net of realistic
trading costs as required by the brief.

Margin model (deliberately simple for a local single-user tool): opening a
position locks notional/leverage as margin; closing releases that margin and
realizes the full leveraged P&L on the position, net of both fills' costs.
"""

from __future__ import annotations

import math
from dataclasses import dataclass


@dataclass
class Position:
    ticker: str
    quantity: float
    avg_price: float
    margin_used: float
    entry_cost: float
    opened_cycle: int
    opened_ts: str


class Portfolio:
    def __init__(self, cash: float, leverage: float, config):
        self.cash = cash
        self.leverage = leverage
        self.config = config
        self.positions: dict[str, Position] = {}

    def has_position(self, ticker: str) -> bool:
        return ticker in self.positions

    def open_slots(self) -> int:
        return max(0, self.config.max_positions - len(self.positions))

    def _costs(self, notional: float, is_sell: bool) -> float:
        cost = notional * (self.config.brokerage_pct + self.config.slippage_pct)
        if is_sell:
            cost += notional * self.config.stt_pct
        return cost

    def size_new_position(self, price: float) -> int:
        """Quantity affordable for one new position given free cash, leverage
        and the per-trade allocation cap."""
        allocation = self.cash * self.leverage * self.config.position_size_pct
        qty = math.floor(allocation / price) if price > 0 else 0
        return max(0, qty)

    def buy(self, ticker: str, price: float, ts: str, cycle: int) -> dict | None:
        if self.has_position(ticker) or self.open_slots() <= 0:
            return None
        qty = self.size_new_position(price)
        if qty <= 0:
            return None
        notional = qty * price
        entry_cost = self._costs(notional, is_sell=False)
        margin = notional / self.leverage
        if margin + entry_cost > self.cash:
            return None
        self.cash -= margin + entry_cost
        self.positions[ticker] = Position(ticker, qty, price, margin, entry_cost, cycle, ts)
        return {"action": "BUY", "ticker": ticker, "quantity": qty, "price": price,
                "cost": entry_cost, "cash_after": self.cash, "realized_pnl": None}

    def sell(self, ticker: str, price: float, ts: str, cycle: int) -> dict | None:
        pos = self.positions.pop(ticker, None)
        if pos is None:
            return None
        notional = pos.quantity * price
        exit_cost = self._costs(notional, is_sell=True)
        pnl = (price - pos.avg_price) * pos.quantity
        self.cash += pos.margin_used + pnl - exit_cost
        realized_pnl = pnl - pos.entry_cost - exit_cost
        return {"action": "SELL", "ticker": ticker, "quantity": pos.quantity, "price": price,
                "cost": exit_cost, "cash_after": self.cash, "realized_pnl": realized_pnl}

    def mark_to_market(self, prices: dict[str, float]) -> tuple[float, dict]:
        equity = self.cash
        snapshot = {}
        for ticker, pos in self.positions.items():
            price = prices.get(ticker, pos.avg_price)
            unrealized = (price - pos.avg_price) * pos.quantity
            equity += pos.margin_used + unrealized
            snapshot[ticker] = {
                "quantity": pos.quantity, "avg_price": pos.avg_price,
                "last_price": price, "unrealized_pnl": unrealized,
            }
        return equity, snapshot

    def close_all(self, prices: dict[str, float], ts: str, cycle: int) -> list[dict]:
        results = []
        for ticker in list(self.positions.keys()):
            price = prices.get(ticker)
            if price is None:
                continue
            result = self.sell(ticker, price, ts, cycle)
            if result:
                results.append(result)
        return results
