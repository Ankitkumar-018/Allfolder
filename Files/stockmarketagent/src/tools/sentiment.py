"""News & sentiment analysis tool. VADER is a lightweight lexicon scorer —
good enough for headline-level polarity without pulling in a transformer
model for a local single-user tool."""

from __future__ import annotations

from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

_analyzer = SentimentIntensityAnalyzer()


def analyze_headlines(headlines: list[dict]) -> dict:
    if not headlines:
        return {
            "avg_score": 0.0,
            "label": "neutral",
            "headline_count": 0,
            "top_headlines": [],
        }
    scored = []
    for item in headlines:
        text = f"{item['title']}. {item.get('summary', '')}"
        score = _analyzer.polarity_scores(text)["compound"]
        scored.append((score, item["title"]))
    scored.sort(key=lambda x: abs(x[0]), reverse=True)
    avg_score = sum(s for s, _ in scored) / len(scored)
    label = "positive" if avg_score > 0.15 else ("negative" if avg_score < -0.15 else "neutral")
    return {
        "avg_score": avg_score,
        "label": label,
        "headline_count": len(scored),
        "top_headlines": [t for _, t in scored[:5]],
    }
