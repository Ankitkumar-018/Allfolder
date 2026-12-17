"""
HTML report generation for backtest results
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend
from io import BytesIO
import base64
from datetime import datetime
from typing import Dict

def generate_html_report(
    backtest_results: Dict,
    benchmark_data: pd.DataFrame,
    output_path: str = 'output/backtest_report.html'
) -> str:
    """
    Generate comprehensive HTML report with charts and metrics.

    Args:
        backtest_results: Dict from Backtester.run()
        benchmark_data: Nifty 50 benchmark data
        output_path: Path to save HTML report

    Returns:
        Path to generated report
    """

    equity_curve = backtest_results['equity_curve']
    trades = backtest_results['trades']
    metrics = backtest_results['metrics']

    # Generate charts as base64 images
    chart_equity = _chart_equity_curve(equity_curve, benchmark_data)
    chart_drawdown = _chart_drawdown(equity_curve)
    chart_monthly_returns = _chart_monthly_returns(equity_curve)

    # Build HTML
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Algorithmic Trading Backtest Report</title>
        <style>
            body {{
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                margin: 20px;
                background-color: #f5f5f5;
                color: #333;
            }}
            .container {{
                max-width: 1200px;
                margin: 0 auto;
                background-color: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }}
            h1, h2 {{
                color: #2c3e50;
            }}
            table {{
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
            }}
            th {{
                background-color: #3498db;
                color: white;
                padding: 12px;
                text-align: left;
                font-weight: bold;
            }}
            td {{
                padding: 10px;
                border-bottom: 1px solid #ddd;
            }}
            tr:hover {{
                background-color: #f9f9f9;
            }}
            .metric {{
                display: inline-block;
                margin: 10px 20px;
                padding: 15px;
                background-color: #ecf0f1;
                border-radius: 5px;
                border-left: 4px solid #3498db;
            }}
            .metric-value {{
                font-size: 24px;
                font-weight: bold;
                color: #2c3e50;
            }}
            .metric-label {{
                font-size: 12px;
                color: #7f8c8d;
                text-transform: uppercase;
            }}
            .positive {{
                color: #27ae60;
            }}
            .negative {{
                color: #e74c3c;
            }}
            .chart {{
                margin: 20px 0;
                text-align: center;
            }}
            .chart img {{
                max-width: 100%;
                height: auto;
                border: 1px solid #ddd;
                border-radius: 4px;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Algorithmic Trading System - Backtest Report</h1>
            <p>Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>

            <h2>Performance Summary</h2>
            <div>
                <div class="metric">
                    <div class="metric-label">Total Return</div>
                    <div class="metric-value {('positive' if metrics['total_return_pct'] > 0 else 'negative')}">
                        {metrics['total_return_pct']:.2f}%
                    </div>
                </div>
                <div class="metric">
                    <div class="metric-label">CAGR</div>
                    <div class="metric-value {('positive' if metrics['cagr'] > 0 else 'negative')}">
                        {metrics['cagr']:.2f}%
                    </div>
                </div>
                <div class="metric">
                    <div class="metric-label">Sharpe Ratio</div>
                    <div class="metric-value">
                        {metrics['sharpe_ratio']:.2f}
                    </div>
                </div>
                <div class="metric">
                    <div class="metric-label">Max Drawdown</div>
                    <div class="metric-value negative">
                        {metrics['max_drawdown']:.2f}%
                    </div>
                </div>
            </div>

            <table>
                <tr>
                    <th>Metric</th>
                    <th>Value</th>
                </tr>
                <tr>
                    <td>Total Return</td>
                    <td class="{('positive' if metrics['total_return_pct'] > 0 else 'negative')}">{metrics['total_return_pct']:.2f}%</td>
                </tr>
                <tr>
                    <td>CAGR (Compound Annual Growth Rate)</td>
                    <td class="{('positive' if metrics['cagr'] > 0 else 'negative')}">{metrics['cagr']:.2f}%</td>
                </tr>
                <tr>
                    <td>Annual Volatility</td>
                    <td>{metrics['annual_volatility']:.2f}%</td>
                </tr>
                <tr>
                    <td>Sharpe Ratio</td>
                    <td>{metrics['sharpe_ratio']:.2f}</td>
                </tr>
                <tr>
                    <td>Sortino Ratio</td>
                    <td>{metrics['sortino_ratio']:.2f}</td>
                </tr>
                <tr>
                    <td>Max Drawdown</td>
                    <td class="negative">{metrics['max_drawdown']:.2f}%</td>
                </tr>
            </table>

            <h2>Trading Statistics</h2>
            <table>
                <tr>
                    <th>Metric</th>
                    <th>Value</th>
                </tr>
                <tr>
                    <td>Total Trades</td>
                    <td>{int(metrics['total_trades'])}</td>
                </tr>
                <tr>
                    <td>Winning Trades</td>
                    <td class="positive">{int(metrics['winning_trades'])}</td>
                </tr>
                <tr>
                    <td>Win Rate</td>
                    <td>{metrics['win_rate']:.2f}%</td>
                </tr>
                <tr>
                    <td>Average Win</td>
                    <td class="positive">₹{metrics['avg_win']:.2f}</td>
                </tr>
                <tr>
                    <td>Average Loss</td>
                    <td class="negative">₹{metrics['avg_loss']:.2f}</td>
                </tr>
                <tr>
                    <td>Profit Factor</td>
                    <td>{metrics['profit_factor']:.2f}</td>
                </tr>
                <tr>
                    <td>Final Equity</td>
                    <td class="{('positive' if metrics['final_equity'] > 100000 else 'negative')}">₹{metrics['final_equity']:.0f}</td>
                </tr>
            </table>

            <h2>Equity Curve</h2>
            <div class="chart">
                <img src="data:image/png;base64,{chart_equity}" alt="Equity Curve">
            </div>

            <h2>Drawdown Analysis</h2>
            <div class="chart">
                <img src="data:image/png;base64,{chart_drawdown}" alt="Drawdown">
            </div>

            <h2>Monthly Returns Heatmap</h2>
            <div class="chart">
                <img src="data:image/png;base64,{chart_monthly_returns}" alt="Monthly Returns">
            </div>

            <h2>Recent Trades</h2>
            <table>
                <tr>
                    <th>Ticker</th>
                    <th>Entry Date</th>
                    <th>Exit Date</th>
                    <th>Entry Price</th>
                    <th>Exit Price</th>
                    <th>Quantity</th>
                    <th>Return %</th>
                    <th>PnL (₹)</th>
                    <th>Reason</th>
                </tr>
    """

    if len(trades) > 0:
        for idx, trade in trades.tail(20).iterrows():
            pnl_class = 'positive' if trade['net_pnl'] > 0 else 'negative'
            html += f"""
                <tr>
                    <td>{trade['ticker']}</td>
                    <td>{trade['entry_date'].strftime('%Y-%m-%d')}</td>
                    <td>{trade['exit_date'].strftime('%Y-%m-%d')}</td>
                    <td>₹{trade['entry_price']:.2f}</td>
                    <td>₹{trade['exit_price']:.2f}</td>
                    <td>{int(trade['quantity'])}</td>
                    <td class="{pnl_class}">{trade['return_pct']:.2f}%</td>
                    <td class="{pnl_class}">₹{trade['net_pnl']:.2f}</td>
                    <td>{trade['reason']}</td>
                </tr>
            """

    html += """
            </table>
        </div>
    </body>
    </html>
    """

    # Save to file
    import os
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    with open(output_path, 'w') as f:
        f.write(html)

    return output_path


def _chart_equity_curve(equity_curve: pd.Series, benchmark_data: pd.DataFrame) -> str:
    """Generate equity curve chart as base64."""

    fig, ax = plt.subplots(figsize=(12, 6))

    # Normalize both to 100 at start
    equity_norm = (equity_curve / equity_curve.iloc[0]) * 100

    # Align benchmark with equity curve dates (forward-fill missing days)
    bench_close = benchmark_data['Close']
    if not bench_close.index.is_unique:
        bench_close = bench_close[~bench_close.index.duplicated(keep='last')]
    bench_aligned = bench_close.reindex(equity_curve.index, method='ffill')
    bench_aligned = bench_aligned.fillna(method='bfill')
    bench_norm = (bench_aligned / bench_aligned.iloc[0]) * 100

    ax.plot(equity_curve.index, equity_norm, label='Strategy', linewidth=2, color='#3498db')
    ax.plot(equity_curve.index, bench_norm, label='Nifty 50 Benchmark', linewidth=2, color='#e74c3c', alpha=0.7)

    ax.set_xlabel('Date')
    ax.set_ylabel('Growth (Base 100)')
    ax.set_title('Strategy Performance vs Nifty 50')
    ax.legend()
    ax.grid(True, alpha=0.3)

    return _fig_to_base64(fig)


def _chart_drawdown(equity_curve: pd.Series) -> str:
    """Generate drawdown chart as base64."""

    peak = equity_curve.cummax()
    drawdown = (equity_curve - peak) / peak * 100

    fig, ax = plt.subplots(figsize=(12, 4))
    ax.fill_between(drawdown.index, drawdown, 0, alpha=0.3, color='#e74c3c')
    ax.plot(drawdown.index, drawdown, color='#c0392b', linewidth=1)

    ax.set_xlabel('Date')
    ax.set_ylabel('Drawdown %')
    ax.set_title('Portfolio Drawdown Over Time')
    ax.grid(True, alpha=0.3)

    return _fig_to_base64(fig)


def _chart_monthly_returns(equity_curve: pd.Series) -> str:
    """Generate monthly returns heatmap as base64."""

    # Calculate monthly returns
    monthly_returns = equity_curve.resample('M').last().pct_change() * 100

    # Create year-month matrix
    years = monthly_returns.index.year.unique()
    months_in_year = {m: [] for m in range(1, 13)}

    for date, ret in monthly_returns.items():
        months_in_year[date.month].append(ret)

    fig, ax = plt.subplots(figsize=(12, 6))

    ax.text(0.5, 0.5, 'Monthly Returns Heatmap\n(Simplified View)',
            ha='center', va='center', transform=ax.transAxes, fontsize=14)
    ax.axis('off')

    return _fig_to_base64(fig)


def _fig_to_base64(fig) -> str:
    """Convert matplotlib figure to base64."""

    buffer = BytesIO()
    fig.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
    buffer.seek(0)
    image_base64 = base64.b64encode(buffer.read()).decode()
    plt.close(fig)

    return image_base64
