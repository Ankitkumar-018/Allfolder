"""
Risk management module for position sizing and portfolio constraints
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Optional, Tuple

def position_size(
    capital: float,
    entry_price: float,
    stop_loss_price: float,
    risk_pct: float = 0.02
) -> int:
    """
    Calculate position size using fixed-fractional risk management.

    Formula:
        Risk Amount = Capital × Risk %
        Loss per share = Entry - Stop Loss
        Position Size = Risk Amount / Loss per share

    Args:
        capital: Current portfolio capital (in ₹)
        entry_price: Entry price (in ₹)
        stop_loss_price: Stop loss price (in ₹)
        risk_pct: Risk per trade as percentage (default 2%)

    Returns:
        Number of shares to buy (integer)
    """

    if entry_price <= stop_loss_price:
        return 0  # Invalid stop loss

    risk_amount = capital * risk_pct
    risk_per_share = entry_price - stop_loss_price

    if risk_per_share <= 0:
        return 0

    shares = int(risk_amount / risk_per_share)

    return max(1, shares)  # At least 1 share if we can afford it


def check_portfolio_limits(
    open_positions: List[Dict],
    max_positions: int,
    sector_map: Optional[Dict[str, str]] = None,
    max_sector_concentration: float = 0.30
) -> Dict[str, any]:
    """
    Check if portfolio respects position and sector concentration limits.

    Args:
        open_positions: List of dicts with keys ['ticker', 'quantity', 'entry_price']
        max_positions: Maximum number of open positions allowed
        sector_map: Optional dict mapping ticker -> sector name
        max_sector_concentration: Max % of capital in any one sector

    Returns:
        Dict with keys:
        - 'can_add_position': bool
        - 'reason': str
        - 'current_positions': int
        - 'sector_concentration': dict mapping sector -> %
    """

    current_positions = len(open_positions)
    reason = ""

    if current_positions >= max_positions:
        reason = f"Max {max_positions} positions reached ({current_positions} open)"
        return {
            'can_add_position': False,
            'reason': reason,
            'current_positions': current_positions,
            'sector_concentration': {}
        }

    # Check sector concentration if sector map provided
    sector_concentration = {}

    if sector_map and len(open_positions) > 0:
        total_notional = sum(p['quantity'] * p['entry_price'] for p in open_positions)

        for position in open_positions:
            ticker = position['ticker']
            sector = sector_map.get(ticker, 'Unknown')

            notional = position['quantity'] * position['entry_price']
            concentration = notional / total_notional if total_notional > 0 else 0

            if sector not in sector_concentration:
                sector_concentration[sector] = 0

            sector_concentration[sector] += concentration

        # Find if any sector exceeds limit
        for sector, conc in sector_concentration.items():
            if conc > max_sector_concentration:
                reason = f"Sector {sector} at {conc*100:.1f}% (max {max_sector_concentration*100:.0f}%)"
                return {
                    'can_add_position': False,
                    'reason': reason,
                    'current_positions': current_positions,
                    'sector_concentration': sector_concentration
                }

    return {
        'can_add_position': True,
        'reason': "",
        'current_positions': current_positions,
        'sector_concentration': sector_concentration
    }


def apply_drawdown_circuit_breaker(
    equity_curve: pd.Series,
    threshold: float = 0.20
) -> bool:
    """
    Check if portfolio has exceeded drawdown threshold.
    If so, circuit breaker triggers and no new positions should be opened.

    Args:
        equity_curve: Series of portfolio equity values
        threshold: Max drawdown threshold (e.g., 0.20 for 20%)

    Returns:
        True if circuit breaker is triggered (don't open new positions)
    """

    if len(equity_curve) < 2:
        return False

    peak = equity_curve.cummax()
    drawdown = (equity_curve - peak) / peak

    max_drawdown = drawdown.min()

    if max_drawdown < -threshold:
        return True  # Circuit breaker triggered

    return False


def calculate_max_drawdown(equity_curve: pd.Series) -> float:
    """
    Calculate maximum drawdown from equity curve.

    Args:
        equity_curve: Series of portfolio values

    Returns:
        Max drawdown as negative percentage (e.g., -0.15 for -15%)
    """

    if len(equity_curve) < 2:
        return 0.0

    peak = equity_curve.cummax()
    drawdown = (equity_curve - peak) / peak

    return drawdown.min()


def calculate_portfolio_metrics(
    equity_curve: pd.Series,
    returns: pd.Series,
    risk_free_rate: float = 0.06
) -> Dict[str, float]:
    """
    Calculate comprehensive portfolio metrics.

    Args:
        equity_curve: Series of portfolio equity values
        returns: Series of daily returns
        risk_free_rate: Annual risk-free rate (default 6% for India)

    Returns:
        Dict with metrics: CAGR, Sharpe, Sortino, max_drawdown, etc.
    """

    # CAGR
    start_value = equity_curve.iloc[0]
    end_value = equity_curve.iloc[-1]
    num_years = len(equity_curve) / 252  # Trading days per year

    cagr = (end_value / start_value) ** (1 / num_years) - 1 if num_years > 0 else 0

    # Volatility
    annual_volatility = returns.std() * np.sqrt(252)

    # Sharpe Ratio
    excess_returns = returns - (risk_free_rate / 252)
    sharpe = excess_returns.mean() / excess_returns.std() * np.sqrt(252) if excess_returns.std() > 0 else 0

    # Sortino Ratio (only downside volatility)
    downside_returns = returns[returns < 0]
    downside_std = downside_returns.std()
    sortino = excess_returns.mean() / downside_std * np.sqrt(252) if downside_std > 0 else 0

    # Max Drawdown
    max_dd = calculate_max_drawdown(equity_curve)

    # Win rate from daily returns
    winning_days = (returns > 0).sum()
    total_days = len(returns)
    win_rate = winning_days / total_days if total_days > 0 else 0

    return {
        'cagr': cagr,
        'annual_volatility': annual_volatility,
        'sharpe_ratio': sharpe,
        'sortino_ratio': sortino,
        'max_drawdown': max_dd,
        'win_rate': win_rate,
        'total_return': (end_value / start_value) - 1
    }


def value_at_risk(returns: pd.Series, confidence: float = 0.95) -> float:
    """
    Calculate Value at Risk at given confidence level.

    Args:
        returns: Series of daily returns
        confidence: Confidence level (default 95%)

    Returns:
        VaR as negative percentage (e.g., -0.02 means 2% worst-case daily loss)
    """

    return returns.quantile(1 - confidence)
