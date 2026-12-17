"""Gemini-backed investment committee. One structured call per stock per
cycle plays all 6 analyst personas plus a critic and returns strict JSON —
this keeps API usage low (watchlist_size calls/cycle instead of 7x) while
still producing distinct, loggable per-agent verdicts, which is what the
report and consensus engine need.

Falls back to a neutral WAIT verdict set on any API/parsing failure so a
flaky call never crashes a running session.
"""

from __future__ import annotations

import json
import logging
import os

from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

_client: genai.Client | None = None


def get_client() -> genai.Client:
    global _client
    if _client is None:
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY not set — copy .env.example to .env and fill it in")
        _client = genai.Client(api_key=api_key)
    return _client


_AGENT_VERDICT_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "action": {"type": "STRING", "enum": ["BUY", "SELL", "HOLD", "WAIT"]},
        "confidence": {"type": "NUMBER", "description": "0.0-1.0"},
        "direction": {"type": "NUMBER", "description": "-1.0 (bearish) to 1.0 (bullish)"},
        "reasoning": {"type": "STRING"},
        "evidence": {"type": "ARRAY", "items": {"type": "STRING"}},
    },
    "required": ["action", "confidence", "direction", "reasoning", "evidence"],
}

ANALYST_NAMES = ["technical", "fundamental", "sentiment", "macro_policy", "risk", "opportunity"]

_COMMITTEE_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "analysts": {
            "type": "OBJECT",
            "properties": {name: _AGENT_VERDICT_SCHEMA for name in ANALYST_NAMES},
            "required": ANALYST_NAMES,
        },
        "critic": {
            "type": "OBJECT",
            "properties": {
                "comments": {"type": "STRING"},
                "confidence_adjustments": {
                    "type": "OBJECT",
                    "properties": {name: {"type": "NUMBER"} for name in ANALYST_NAMES},
                },
                "flags": {"type": "ARRAY", "items": {"type": "STRING"}},
            },
            "required": ["comments", "confidence_adjustments", "flags"],
        },
    },
    "required": ["analysts", "critic"],
}

_SYSTEM_INSTRUCTION = """You are an autonomous multi-agent investment committee doing INTRADAY
PAPER TRADING on the Indian stock market (NSE). You must role-play SEVEN distinct experts and
return your answer ONLY as JSON matching the given schema. Do not recommend real trading advice
disclaimers — this is a simulation.

Six analysts, each must give an independent action/confidence/direction/reasoning grounded ONLY
in the numeric evidence provided to them (do not invent data):
- technical: reads the technical indicator numbers (RSI, MACD, EMA9/21, ATR, volume ratio) AND the
  linear-trend forecast (predicted % change next bar, R² fit quality) for short-term price direction.
  Treat a low-R² forecast as weak evidence, not a strong signal.
- fundamental: reads valuation/quality numbers (PE, margins, debt/equity, 52w range) for whether
  the stock is fundamentally supported at the current price.
- sentiment: reads the news headline sentiment score and headlines for whether news tone supports
  or contradicts the price action.
- macro_policy: reads the Nifty index trend and macro/policy headlines for broad tailwind/headwind.
- risk: reads volatility, VaR and drawdown numbers; should be the most conservative voice and
  explicitly flag when volatility or leveraged exposure is elevated.
- opportunity: reads relative-strength vs the index/other watchlist candidates for whether this
  stock is a better opportunity than sitting out or switching to an alternative.

Then one critic reviews all six verdicts: flag contradictions, call out any analyst whose
confidence looks unsupported by its own evidence, and propose confidence_adjustments (small
deltas, e.g. -0.2 to +0.1) per analyst. confidence and direction must be independent numbers —
a low-confidence agent can still point in a strong direction, and vice versa.
"""


def build_prompt(ticker: str, tool_bundle: dict, macro_context: dict, alternatives: list[str],
                  current_position: dict | None) -> str:
    payload = {
        "ticker": ticker,
        "technical_evidence": tool_bundle["technical"],
        "fundamental_evidence": tool_bundle["fundamental"],
        "sentiment_evidence": tool_bundle["sentiment"],
        "risk_evidence": tool_bundle["risk"],
        "opportunity_evidence": tool_bundle["opportunity"],
        "macro_context": macro_context,
        "alternative_candidates_in_watchlist": alternatives,
        "current_position": current_position or "none",
    }
    return "Evaluate this stock for the current cycle:\n" + json.dumps(payload, indent=2, default=str)


def call_committee(ticker: str, tool_bundle: dict, macro_context: dict, alternatives: list[str],
                    current_position: dict | None, model: str) -> dict:
    client = get_client()
    prompt = build_prompt(ticker, tool_bundle, macro_context, alternatives, current_position)
    try:
        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=_SYSTEM_INSTRUCTION,
                response_mime_type="application/json",
                response_schema=_COMMITTEE_SCHEMA,
                temperature=0.4,
            ),
        )
        data = json.loads(response.text)
        _validate(data)
        return data
    except Exception as exc:
        logger.warning("Gemini committee call failed for %s: %s — using neutral fallback", ticker, exc)
        return _fallback()


def _validate(data: dict) -> None:
    for name in ANALYST_NAMES:
        v = data["analysts"][name]
        assert v["action"] in ("BUY", "SELL", "HOLD", "WAIT")
        assert -1.0 <= float(v["direction"]) <= 1.0
        assert 0.0 <= float(v["confidence"]) <= 1.0


def _fallback() -> dict:
    neutral = {
        "action": "WAIT", "confidence": 0.1, "direction": 0.0,
        "reasoning": "committee call failed, defaulting to neutral", "evidence": [],
    }
    return {
        "analysts": {name: dict(neutral) for name in ANALYST_NAMES},
        "critic": {"comments": "committee call failed", "confidence_adjustments": {}, "flags": ["api_failure"]},
    }
