"""Renders the end-of-session report: final portfolio value, net profit,
trade history and the full explainable decision log (every agent verdict,
critic note and consensus reasoning), as one self-contained static HTML file
you can open straight from disk."""

from __future__ import annotations

import json
from collections import defaultdict
from datetime import datetime
from pathlib import Path

from . import storage

# --- palette (dataviz skill reference palette, validated) ---
BLUE = "#2a78d6"
BLUE_DARK = "#3987e5"
GOOD = "#0ca30c"
GOOD_DARK = "#0ca30c"
CRITICAL = "#d03b3b"
CRITICAL_DARK = "#e66767"


def generate_html_report(session_id: int, config) -> str:
    data = storage.fetch_session_report_data(config.db_path, session_id)
    session = data["session"]
    snapshots = data["snapshots"]
    trades = data["trades"]

    starting_capital = session["starting_capital"]
    final_value = snapshots[-1]["total_value"] if snapshots else starting_capital
    net_profit = final_value - starting_capital
    growth_pct = (net_profit / starting_capital * 100) if starting_capital else 0.0

    closed = [t for t in trades if t["action"] == "SELL" and t["realized_pnl"] is not None]
    wins = [t for t in closed if t["realized_pnl"] > 0]
    win_rate = (len(wins) / len(closed) * 100) if closed else 0.0

    chart_svg = _sparkline(snapshots, starting_capital)
    stat_tiles = _stat_tiles(final_value, net_profit, growth_pct, win_rate, len(closed))
    trade_table = _trade_table(trades)
    decision_log = _decision_log(data)
    reliability_table = _reliability_table(data["reliability"])

    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Committee Session #{session_id} Report</title>
<style>
  :root {{
    --surface-1: #fcfcfb; --page: #f9f9f7; --text-primary: #0b0b0b;
    --text-secondary: #52514e; --muted: #898781; --gridline: #e1e0d9;
    --border: rgba(11,11,11,0.10); --blue: {BLUE}; --good: {GOOD}; --critical: {CRITICAL};
  }}
  @media (prefers-color-scheme: dark) {{
    :root {{
      --surface-1: #1a1a19; --page: #0d0d0d; --text-primary: #ffffff;
      --text-secondary: #c3c2b7; --muted: #898781; --gridline: #2c2c2a;
      --border: rgba(255,255,255,0.10); --blue: {BLUE_DARK}; --good: {GOOD_DARK}; --critical: {CRITICAL_DARK};
    }}
  }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0; background: var(--page); color: var(--text-primary);
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    padding: 32px 20px 80px;
  }}
  .wrap {{ max-width: 900px; margin: 0 auto; }}
  h1 {{ font-size: 20px; margin: 0 0 4px; }}
  .subtitle {{ color: var(--text-secondary); font-size: 13px; margin-bottom: 28px; }}
  .card {{
    background: var(--surface-1); border: 1px solid var(--border);
    border-radius: 10px; padding: 20px; margin-bottom: 20px;
  }}
  .tiles {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 20px; }}
  .tile {{ background: var(--surface-1); border: 1px solid var(--border); border-radius: 10px; padding: 16px; }}
  .tile .label {{ font-size: 12px; color: var(--text-secondary); }}
  .tile .value {{ font-size: 24px; font-weight: 600; margin-top: 4px; }}
  .tile .value.good {{ color: var(--good); }}
  .tile .value.critical {{ color: var(--critical); }}
  table {{ width: 100%; border-collapse: collapse; font-size: 13px; }}
  th {{ text-align: left; color: var(--muted); font-weight: 500; font-size: 11px;
        text-transform: uppercase; letter-spacing: .03em; padding: 6px 10px; border-bottom: 1px solid var(--gridline); }}
  td {{ padding: 8px 10px; border-bottom: 1px solid var(--gridline); font-variant-numeric: tabular-nums; }}
  tr:last-child td {{ border-bottom: none; }}
  .pnl-good {{ color: var(--good); }}
  .pnl-critical {{ color: var(--critical); }}
  .section-title {{ font-size: 15px; font-weight: 600; margin: 0 0 12px; }}
  details {{ border-bottom: 1px solid var(--gridline); padding: 10px 0; }}
  details:last-child {{ border-bottom: none; }}
  summary {{ cursor: pointer; font-size: 13px; }}
  summary .verdict {{ font-weight: 600; }}
  .agent-row {{ display: flex; gap: 10px; padding: 6px 0 6px 20px; font-size: 12.5px; border-top: 1px dashed var(--gridline); }}
  .agent-row .name {{ width: 110px; flex-shrink: 0; color: var(--text-secondary); }}
  .agent-row .meta {{ width: 170px; flex-shrink: 0; font-variant-numeric: tabular-nums; }}
  .reasoning {{ color: var(--text-secondary); font-size: 12.5px; margin: 8px 0 0 20px; }}
  .critic {{ font-size: 12.5px; margin: 8px 0 0 20px; font-style: italic; color: var(--text-secondary); }}
</style>
</head>
<body>
<div class="wrap">
  <h1>Autonomous Investment Committee — Session #{session_id}</h1>
  <div class="subtitle">{session['start_ts']} &rarr; {session.get('end_ts') or 'in progress'} ·
    capital &#8377;{starting_capital:,.0f} · leverage {session['leverage']}:1</div>

  {stat_tiles}

  <div class="card">
    <div class="section-title">Portfolio value over session</div>
    {chart_svg}
  </div>

  <div class="card">
    <div class="section-title">Trade history</div>
    {trade_table}
  </div>

  <div class="card">
    <div class="section-title">Agent reliability (trust learned this session)</div>
    {reliability_table}
  </div>

  <div class="card">
    <div class="section-title">Complete explainable decision log</div>
    {decision_log}
  </div>
</div>
</body>
</html>"""

    Path(config.reports_dir).mkdir(parents=True, exist_ok=True)
    out_path = Path(config.reports_dir) / f"session_{session_id}.html"
    out_path.write_text(html)
    return str(out_path)


def _stat_tiles(final_value, net_profit, growth_pct, win_rate, n_closed) -> str:
    profit_cls = "good" if net_profit >= 0 else "critical"
    sign = "+" if net_profit >= 0 else ""
    return f"""
  <div class="tiles">
    <div class="tile"><div class="label">Final portfolio value</div>
      <div class="value">&#8377;{final_value:,.0f}</div></div>
    <div class="tile"><div class="label">Net profit</div>
      <div class="value {profit_cls}">{sign}&#8377;{net_profit:,.0f} ({sign}{growth_pct:.1f}%)</div></div>
    <div class="tile"><div class="label">Win rate</div>
      <div class="value">{win_rate:.0f}%</div></div>
    <div class="tile"><div class="label">Trades closed</div>
      <div class="value">{n_closed}</div></div>
  </div>"""


def _sparkline(snapshots: list[dict], starting_capital: float) -> str:
    values = [s["total_value"] for s in snapshots] or [starting_capital, starting_capital]
    if len(values) == 1:
        values = [starting_capital, values[0]]
    w, h, pad = 820, 160, 12
    lo, hi = min(values + [starting_capital]), max(values + [starting_capital])
    span = (hi - lo) or 1.0
    n = len(values)
    step = (w - 2 * pad) / (n - 1)

    def xy(i, v):
        x = pad + i * step
        y = pad + (1 - (v - lo) / span) * (h - 2 * pad)
        return x, y

    points = [xy(i, v) for i, v in enumerate(values)]
    line_path = "M " + " L ".join(f"{x:.1f},{y:.1f}" for x, y in points)
    area_path = line_path + f" L {points[-1][0]:.1f},{h - pad} L {points[0][0]:.1f},{h - pad} Z"
    last_x, last_y = points[-1]
    baseline_x0, baseline_y = xy(0, starting_capital)[0], xy(0, starting_capital)[1]

    return f"""
    <svg viewBox="0 0 {w} {h}" width="100%" height="{h}" role="img" aria-label="Portfolio value line chart">
      <line x1="{pad}" y1="{baseline_y:.1f}" x2="{w - pad}" y2="{baseline_y:.1f}"
            stroke="var(--gridline)" stroke-width="1" stroke-dasharray="0"/>
      <path d="{area_path}" fill="var(--blue)" fill-opacity="0.10" stroke="none"/>
      <path d="{line_path}" fill="none" stroke="var(--blue)" stroke-width="2"
            stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="{last_x:.1f}" cy="{last_y:.1f}" r="4" fill="var(--blue)" stroke="var(--surface-1)" stroke-width="2"/>
      <text x="{last_x - 6:.1f}" y="{last_y - 10:.1f}" text-anchor="end" font-size="11"
            fill="var(--text-secondary)">&#8377;{values[-1]:,.0f}</text>
      <text x="{pad}" y="{baseline_y - 6:.1f}" font-size="10" fill="var(--muted)">start &#8377;{starting_capital:,.0f}</text>
    </svg>"""


def _trade_table(trades: list[dict]) -> str:
    if not trades:
        return "<p style='color:var(--muted); font-size:13px;'>No trades executed this session.</p>"
    rows = []
    for t in trades:
        pnl = t["realized_pnl"]
        if pnl is None:
            pnl_cell = "&mdash;"
        else:
            cls = "pnl-good" if pnl >= 0 else "pnl-critical"
            sign = "+" if pnl >= 0 else ""
            pnl_cell = f'<span class="{cls}">{sign}&#8377;{pnl:,.0f}</span>'
        rows.append(
            f"<tr><td>{t['ts'][11:19]}</td><td>{t['ticker']}</td><td>{t['action']}</td>"
            f"<td>{t['quantity']:.0f}</td><td>&#8377;{t['price']:,.2f}</td>"
            f"<td>&#8377;{t['cost']:,.2f}</td><td>{pnl_cell}</td></tr>"
        )
    return (
        "<table><thead><tr><th>Time</th><th>Ticker</th><th>Action</th><th>Qty</th>"
        "<th>Price</th><th>Cost</th><th>Realized P&amp;L</th></tr></thead>"
        f"<tbody>{''.join(rows)}</tbody></table>"
    )


def _reliability_table(reliability: list[dict]) -> str:
    if not reliability:
        return "<p style='color:var(--muted); font-size:13px;'>No reliability data yet.</p>"
    rows = [
        f"<tr><td>{r['agent_name']}</td><td>{r['total_count']:.0f}</td>"
        f"<td>{r['accuracy']*100:.0f}%</td><td>{r['trust_score']:.2f}</td></tr>"
        for r in sorted(reliability, key=lambda r: r["trust_score"], reverse=True)
    ]
    return (
        "<table><thead><tr><th>Agent</th><th>Predictions scored</th><th>Accuracy</th>"
        "<th>Trust weight</th></tr></thead>"
        f"<tbody>{''.join(rows)}</tbody></table>"
    )


def _decision_log(data: dict) -> str:
    calls_by_key = defaultdict(list)
    for c in data["agent_calls"]:
        calls_by_key[(c["cycle"], c["ticker"])].append(c)
    critic_by_key = {(c["cycle"], c["ticker"]): c for c in data["critic_notes"]}

    if not data["decisions"]:
        return "<p style='color:var(--muted); font-size:13px;'>No decisions logged.</p>"

    blocks = []
    for d in data["decisions"]:
        key = (d["cycle"], d["ticker"])
        agents = calls_by_key.get(key, [])
        critic = critic_by_key.get(key)
        alt = json.loads(d["alternatives_json"] or "[]")
        rr = json.loads(d["expected_risk_return_json"] or "{}")

        agent_rows = "".join(
            f"""<div class="agent-row">
                  <div class="name">{a['agent_name']}</div>
                  <div class="meta">{a['action']} · conf {a['confidence']:.2f} · dir {a['direction']:+.2f}</div>
                  <div>{a['reasoning']}</div>
                </div>"""
            for a in agents
        )
        critic_html = (
            f'<div class="critic">Critic: {critic["comments"]}</div>' if critic and critic.get("comments") else ""
        )

        blocks.append(f"""
        <details>
          <summary>
            <span class="verdict">{d['ts'][11:19]} · {d['ticker']} · {d['verdict_action']}</span>
            &nbsp;— directional confidence {d['directional_confidence']:+.2f}
          </summary>
          <div class="reasoning">{d['reasoning_summary']}</div>
          <div class="reasoning">Alternatives considered: {', '.join(alt) or 'none'}</div>
          <div class="reasoning">Expected risk: VaR95 {rr.get('var_95_pct', 0):+.2%} (leveraged {rr.get('leveraged_var_95_pct', 0):+.2%}),
            recent max drawdown {rr.get('max_drawdown_pct', 0):+.2%}</div>
          {agent_rows}
          {critic_html}
        </details>""")
    return "".join(blocks)
