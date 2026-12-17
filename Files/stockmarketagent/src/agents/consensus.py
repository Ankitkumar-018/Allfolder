"""Directional Confidence-Aware Consensus — the one piece of this system that
is deliberately NOT an LLM call. Simple majority voting or plain confidence
averaging is explicitly disallowed by spec, so each agent's influence on the
final directional_confidence score is the product of four independent
signals: its stated confidence, its historical reliability (trust, learned
from past cycles), how relevant its expertise is to the current market
regime, and whether it agrees with the emerging consensus direction."""

from __future__ import annotations


def _sign(x: float) -> int:
    if x > 0.05:
        return 1
    if x < -0.05:
        return -1
    return 0


def _regime_relevance(base_relevance: dict, risk_evidence: dict) -> dict:
    """Nudge context relevance per regime: choppy/volatile markets should
    lean more on risk (and technical, which reacts fastest), less on
    fundamentals (which don't move intraday anyway)."""
    relevance = dict(base_relevance)
    if risk_evidence.get("risk_label") == "high":
        relevance["risk"] = relevance.get("risk", 1.0) * 1.3
        relevance["technical"] = relevance.get("technical", 1.0) * 1.15
        relevance["fundamental"] = relevance.get("fundamental", 1.0) * 0.8
    elif risk_evidence.get("risk_label") == "low":
        relevance["opportunity"] = relevance.get("opportunity", 1.0) * 1.1
    return relevance


def compute_consensus(analysts: dict, critic: dict, trust_map: dict, base_relevance: dict,
                       risk_evidence: dict, config, has_position: bool) -> dict:
    relevance = _regime_relevance(base_relevance, risk_evidence)
    adjustments = critic.get("confidence_adjustments", {}) or {}

    rows = {}
    for name, verdict in analysts.items():
        adj_conf = max(0.0, min(1.0, float(verdict["confidence"]) + float(adjustments.get(name, 0.0))))
        rows[name] = {
            "agent": name,
            "action": verdict["action"],
            "raw_confidence": float(verdict["confidence"]),
            "adjusted_confidence": adj_conf,
            "direction": float(verdict["direction"]),
            "trust": trust_map.get(name, config.default_trust),
            "relevance": relevance.get(name, 1.0),
        }

    # rough preliminary direction (unweighted) just to measure agreement against
    prelim = sum(r["direction"] * r["adjusted_confidence"] for r in rows.values())
    prelim_sign = _sign(prelim)

    weighted_votes = []
    for r in rows.values():
        agreement = 1.0
        if prelim_sign != 0:
            agreement = 1.15 if _sign(r["direction"]) == prelim_sign else (0.85 if _sign(r["direction"]) == -prelim_sign else 1.0)
        weight = r["adjusted_confidence"] * r["trust"] * r["relevance"] * agreement
        weighted_votes.append({**r, "agreement": agreement, "weight": weight,
                                "contribution": weight * r["direction"]})

    total_weight = sum(v["weight"] for v in weighted_votes)
    directional_confidence = (
        sum(v["contribution"] for v in weighted_votes) / total_weight if total_weight > 0 else 0.0
    )
    directional_confidence = max(-1.0, min(1.0, directional_confidence))

    if directional_confidence >= config.buy_threshold:
        verdict_action = "BUY"
    elif directional_confidence <= config.sell_threshold:
        verdict_action = "SELL" if has_position else "WAIT"
    else:
        verdict_action = "HOLD" if has_position else "WAIT"

    weighted_votes.sort(key=lambda v: v["weight"], reverse=True)
    top = weighted_votes[:3]
    driver_text = "; ".join(
        f"{v['agent']} ({v['action']}, dir={v['direction']:+.2f}, weight={v['weight']:.2f})" for v in top
    )
    reasoning_summary = (
        f"Directional confidence {directional_confidence:+.2f} -> {verdict_action}. "
        f"Top-weighted agents: {driver_text}. Critic: {critic.get('comments', '').strip() or 'no major flags'}"
    )

    return {
        "directional_confidence": directional_confidence,
        "verdict_action": verdict_action,
        "weighted_votes": weighted_votes,
        "reasoning_summary": reasoning_summary,
        "expected_risk_return": {
            "expected_direction": directional_confidence,
            "var_95_pct": risk_evidence.get("var_95_pct"),
            "leveraged_var_95_pct": risk_evidence.get("leveraged_var_95_pct"),
            "max_drawdown_pct": risk_evidence.get("max_drawdown_pct"),
        },
    }
