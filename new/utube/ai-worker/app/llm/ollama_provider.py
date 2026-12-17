import json
import re
from typing import Any

import httpx

from app.llm.base import AIProvider

SCRIPT_ANALYSIS_SYSTEM = """You are a presentation script analyst. You split narration scripts into
logical presentation sections without rewriting the narration. Always respond with strict JSON only,
no markdown fences, no commentary, no <think> tags."""

SLIDE_PLAN_SYSTEM = """You are a presentation slide planner. Given a narration script already divided
into sections, you produce a concise slide plan: short titles, a few supporting bullet points (never a
copy of the narration), a visual concept, and a layout. Slides support the narration, they do not
duplicate it. Always respond with strict JSON only, no markdown fences, no commentary, no <think> tags."""

VISUAL_PLAN_SYSTEM = """You suggest simple visual actions (cursor, highlight, zoom, emphasis, fade) timed
against a slide's narration duration, to draw attention to the bullet points as they are spoken. Always
respond with a strict JSON array only, no markdown fences, no commentary, no <think> tags."""

ENHANCE_SCRIPT_SYSTEM = """You are a YouTube video reporter/anchor script doctor. You rewrite narration
scripts to sound like a confident on-camera host delivering them live, while preserving every fact from
the original. You never drop content, never switch language, never add JSON or commentary — only the
rewritten narration text, no <think> tags."""


def _strip_think(text: str) -> str:
    return re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL).strip()


def _extract_json(text: str) -> Any:
    text = _strip_think(text)
    match = re.search(r"\{.*\}|\[.*\]", text, re.DOTALL)
    candidate = match.group(0) if match else text
    return json.loads(candidate)


_DECORATION_TRANSLATION = str.maketrans(
    {"#": " ", "*": " ", "_": " ", "`": " ", "—": "-", "–": "-", "’": "'", "‘": "'", "“": '"', "”": '"'}
)


def _decoration_stripped_char(ch: str) -> str:
    """Map one character to its comparison-only form: markdown symbols and emoji
    become a space, smart quotes/dashes fold to their ASCII equivalent. Always
    returns exactly one character, so callers can keep a 1:1 index alignment with
    the original text — only the comparison copy changes, never the stored script."""
    mapped = ch.translate(_DECORATION_TRANSLATION)
    if len(mapped) == 1 and ord(mapped) >= 0x2100 and mapped not in "₹":
        return " "
    return mapped


def _build_normalized_map(script: str) -> tuple[str, list[int]]:
    """Build a whitespace-collapsed, lowercased, decoration-stripped copy of script
    (markdown symbols/emoji removed, smart quotes and dash variants folded to ASCII)
    plus a per-char index back into the original script, so a match found in the
    normalized text can be mapped back to a real offset. This exists because LLMs
    asked to copy a "verbatim" boundary phrase often silently normalize exactly
    this kind of decoration, which would otherwise break exact substring matching."""
    norm_chars: list[str] = []
    index_map: list[int] = []
    prev_space = True
    for i, raw_ch in enumerate(script):
        ch = _decoration_stripped_char(raw_ch)
        if ch.isspace():
            if not prev_space:
                norm_chars.append(" ")
                index_map.append(i)
            prev_space = True
        else:
            norm_chars.append(ch.lower())
            index_map.append(i)
            prev_space = False
    return "".join(norm_chars), index_map


def _find_boundary(
    script: str, norm_script: str, index_map: list[int], phrase: str, search_from: int
) -> int | None:
    """Locate a short verbatim boundary phrase in the original script, at or after
    search_from. Returns None if it can't be found there.

    LLMs are unreliable at reproducing long passages or counting characters, but
    are reliable at copying a short phrase. Splitting the script at LLM-located
    boundary phrases (instead of trusting LLM-echoed narration text or offsets)
    is what keeps the original script as the source of truth.
    """
    phrase = phrase.strip()
    if not phrase:
        return None

    idx = script.find(phrase, search_from)
    if idx != -1:
        return idx

    # Map search_from (an original-script index) into the normalized text before
    # searching there, since normalization can shrink the text (e.g. markdown blank
    # lines collapse to a single space) and the two indices are not interchangeable.
    norm_search_from = 0
    for norm_i, orig_i in enumerate(index_map):
        if orig_i >= search_from:
            norm_search_from = norm_i
            break
    else:
        norm_search_from = len(norm_script)

    norm_idx = norm_script.find(_normalize(phrase), norm_search_from)
    if norm_idx == -1:
        return None
    return index_map[norm_idx]


def _normalize(text: str) -> str:
    stripped = "".join(_decoration_stripped_char(ch) for ch in text)
    return re.sub(r"\s+", " ", stripped).strip().lower()


def _split_script_by_boundaries(script: str, boundaries: list[str]) -> list[tuple[int, int]]:
    norm_script, index_map = _build_normalized_map(script)
    n = len(boundaries)

    resolved: list[int | None] = [None] * n
    search_from = 0
    for i, phrase in enumerate(boundaries):
        idx = _find_boundary(script, norm_script, index_map, phrase, search_from)
        if idx is not None and idx >= search_from:
            resolved[i] = idx
            search_from = idx

    # A boundary phrase the LLM couldn't be found verbatim (or that repeats an
    # earlier occurrence) must not collapse its slide's whole section into a
    # neighbor's — that silently drops content. Interpolate its position between
    # the nearest resolved neighbors instead, so every slide still gets a
    # reasonable share of the script.
    positions = [0] * n
    last_known_pos, last_known_i = 0, -1
    i = 0
    while i < n:
        if resolved[i] is not None:
            positions[i] = resolved[i]
            last_known_pos, last_known_i = resolved[i], i
            i += 1
            continue

        j = i
        while j < n and resolved[j] is None:
            j += 1
        next_known_pos = resolved[j] if j < n else len(script)
        span = j - last_known_i
        for k in range(i, j):
            frac = (k - last_known_i) / span
            positions[k] = int(last_known_pos + frac * (next_known_pos - last_known_pos))
        i = j

    spans = []
    for i, start in enumerate(positions):
        end = positions[i + 1] if i + 1 < len(positions) else len(script)
        spans.append((start, max(end, start)))
    return spans


class OllamaProvider(AIProvider):
    def __init__(self, base_url: str, model: str):
        self.base_url = base_url.rstrip("/")
        self.model = model

    async def _generate(self, prompt: str, system: str | None, json_mode: bool, think: bool = False) -> str:
        payload: dict[str, Any] = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "think": think,
            # Ollama defaults to a 4096-token context window regardless of the model's
            # real max, which silently truncates long scripts (input + output must
            # both fit). 8192 covers a full script rewrite with headroom without the
            # much heavier prefill cost of going straight to 16384 on CPU/Metal.
            "options": {"num_ctx": 8192},
        }
        if system:
            payload["system"] = system
        if json_mode:
            payload["format"] = "json"

        async with httpx.AsyncClient(timeout=600.0) as client:
            res = await client.post(f"{self.base_url}/api/generate", json=payload)
            res.raise_for_status()
            data = res.json()
            return data.get("response", "")

    async def generate_text(self, prompt: str, system: str | None = None) -> str:
        raw = await self._generate(prompt, system, json_mode=False)
        return _strip_think(raw)

    async def generate_json(
        self, prompt: str, system: str | None = None, schema_hint: str | None = None
    ) -> Any:
        full_prompt = prompt
        if schema_hint:
            full_prompt = f"{prompt}\n\nRespond with JSON matching this shape:\n{schema_hint}"
        raw = await self._generate(full_prompt, system, json_mode=True)
        return _extract_json(raw)

    async def analyze_script(self, script: str, language: str, style: str) -> dict:
        prompt = f"""Language: {language}
Style: {style}

Narration script:
---
{script}
---

Split this into logical presentation sections (roughly one idea per slide, ignore markdown symbols like
#, *, and emoji when choosing section breaks). For each section, give a short title, its visualType, and
a "boundaryPhrase": 8-14 consecutive words copied verbatim (same spelling, same words, in order, no
markdown symbols) from where that section BEGINS. Pick words that are UNIQUE to that spot — do not reuse
a phrase, name, or sentence that also appears earlier in the script, or the section boundary can't be
located. The first slide's boundaryPhrase must be the first few words of the whole script. Return JSON:
{{
  "title": "string",
  "language": "{language}",
  "slides": [
    {{
      "slideNumber": 1,
      "title": "string",
      "visualType": "title" | "content" | "comparison" | "closing",
      "boundaryPhrase": "8-14 consecutive words unique to this section, copied verbatim"
    }}
  ]
}}"""
        raw = await self.generate_json(prompt, system=SCRIPT_ANALYSIS_SYSTEM)
        raw_slides = raw.get("slides", [])

        boundaries = [s.get("boundaryPhrase", "") for s in raw_slides]
        spans = _split_script_by_boundaries(script, boundaries)

        slides = []
        for i, s in enumerate(raw_slides):
            start, end = spans[i]
            narration = script[start:end].strip()
            if not narration:
                continue
            slides.append(
                {
                    "slideNumber": i + 1,
                    "title": s.get("title", f"Section {i + 1}"),
                    "scriptStart": start,
                    "scriptEnd": end,
                    "narration": narration,
                    "visualType": s.get("visualType", "content"),
                }
            )

        return {"title": raw.get("title", ""), "language": language, "slides": slides}

    async def generate_slide_plan(self, script: str, language: str, style: str) -> dict:
        analysis = await self.analyze_script(script, language, style)

        # A single batched call asking the model to design every slide at once was
        # unreliable in practice: qwen3:8b would default every slide to "bullets"
        # and leave kicker/stats/logoQuery empty, ignoring the schema. Designing one
        # slide per call (the same approach regenerate_slide already uses
        # successfully) gets far more consistent, on-schema results, at the cost of
        # more (sequential) model calls.
        slides = []
        for analyzed in analysis["slides"]:
            design = await self._design_one_slide(
                analyzed["narration"], language, style, analyzed["title"]
            )
            slides.append(
                {
                    "slideNumber": analyzed["slideNumber"],
                    "kicker": design.get("kicker", ""),
                    "title": design.get("title", analyzed["title"]),
                    "subtitle": design.get("subtitle", ""),
                    "bullets": design.get("bullets", []),
                    "stats": design.get("stats", []),
                    "logoQuery": design.get("logoQuery", ""),
                    "visualType": analyzed["visualType"],
                    "layout": design.get("layout", "bullets"),
                    "narration": analyzed["narration"],
                    "scriptStart": analyzed["scriptStart"],
                    "scriptEnd": analyzed["scriptEnd"],
                }
            )

        return {"title": analysis.get("title", ""), "language": language, "slides": slides}

    async def _design_one_slide(self, narration: str, language: str, style: str, title: str) -> dict:
        prompt = f"""Language: {language}
Style: {style}
Current slide title (may be reused or improved): {title}

Narration for this one slide (verbatim, do not rewrite it):
---
{narration}
---

Design this slide. Do not duplicate the narration as slide text — keep it concise and supportive.

Pick ONE layout:
- "stats": the content is fundamentally about numbers — prices, percentages, counts, ratings, fees,
  before/after comparisons. Fill "stats" with 2-4 {{label, value, tone}} entries, leave "bullets" empty.
- "bullets": qualitative points, features, explanations, steps. Fill "bullets", leave "stats" empty.
- "comparison": directly contrasting two or more named things side by side. Put each one's short phrase
  in "bullets", leave "stats" empty.
- "title" / "closing": only if this is clearly the opening or closing slide.

Worked example, for narration "Netflix costs $15.49 a month for the standard plan, up from $13.99 last
year — a 10% increase, though still cheaper than Disney+'s $19.99 premium tier.":
{{
  "kicker": "PRICING",
  "title": "Netflix Pricing",
  "subtitle": "Standard Plan",
  "visualType": "content",
  "layout": "stats",
  "bullets": [],
  "stats": [
    {{ "label": "Current Price", "value": "$15.49/mo", "tone": "neutral" }},
    {{ "label": "Last Year", "value": "$13.99/mo", "tone": "neutral" }},
    {{ "label": "Increase", "value": "+10%", "tone": "negative" }},
    {{ "label": "vs Disney+", "value": "$4.50 cheaper", "tone": "positive" }}
  ],
  "logoQuery": "Netflix"
}}

Now design the slide above in this exact shape:
{{
  "kicker": "short uppercase category label, or empty string",
  "title": "short slide title",
  "subtitle": "optional short subtitle or empty string",
  "visualType": "title" | "content" | "comparison" | "closing",
  "layout": "title" | "bullets" | "stats" | "comparison" | "closing",
  "bullets": ["short phrase", "short phrase"],
  "stats": [
    {{ "label": "short label", "value": "short value", "tone": "positive" | "negative" | "neutral" }}
  ],
  "logoQuery": "the one real-world brand/company/product this slide is about, or empty string"
}}

Set "logoQuery" to a real, well-known brand/company/product name (e.g. "Zerodha", "Netflix", "iPhone")
if this slide is clearly about one such name — check for this every time, don't leave it empty by
default. Never put a generic term, a person's name, or an abstract concept there."""
        return await self.generate_json(prompt, system=SLIDE_PLAN_SYSTEM)

    async def generate_visual_plan(self, slide: dict) -> list[dict]:
        duration_hint = slide.get("estimatedDuration", 15)
        bullets = slide.get("bullets", [])
        prompt = f"""Slide title: {slide.get('title')}
Bullets: {json.dumps(bullets, ensure_ascii=False)}
Narration duration (seconds): {duration_hint}

Suggest 2-4 timed visual actions across the narration duration. Each action's "target" must be one of the
bullet phrases above, or "title". Return JSON:
{{
  "actions": [
    {{ "time": 3.5, "type": "highlight", "target": "bullet phrase" }},
    {{ "time": 9.0, "type": "zoom", "target": "bullet phrase" }}
  ]
}}
Valid "type" values: cursor, highlight, zoom, emphasis, fade. Times must be within
[0, {duration_hint}] and strictly increasing."""
        result = await self.generate_json(prompt, system=VISUAL_PLAN_SYSTEM)

        if isinstance(result, list):
            return result
        if isinstance(result, dict):
            actions = result.get("actions")
            if isinstance(actions, list):
                return actions
            if "time" in result and "type" in result:
                return [result]
        return []

    async def regenerate_slide(self, narration: str, language: str, style: str, title: str) -> dict:
        return await self._design_one_slide(narration, language, style, title)

    async def enhance_script(self, script: str, language: str, style: str) -> str:
        hook_example = {
            "hinglish": "Welcome to the channel! Aaj ke iss video mein hum baat karenge...",
            "hindi": "Namaskar doston, iss video mein hum baat karenge...",
            "english": "Welcome back to the channel! In today's video, we're going to look at...",
        }.get(language, "Welcome back to the channel! Today we're going to look at...")

        sample = script.strip()[:220]

        prompt = f"""The ORIGINAL script is written in {language}, like this real excerpt from it:
"{sample}..."

Original narration script (full):
---
{script}
---

Rewrite this as a confident YouTube reporter/anchor would deliver it on camera. Follow every rule below:

1. LANGUAGE — non-negotiable: write the ENTIRE output in {language}, the exact same word-for-word style
   as the excerpt quoted above (same mix of words/script). Do NOT translate it into plain English. If
   {language} is "hinglish", keep mixing Hindi and English words the way the excerpt does — most
   sentences should still contain everyday Hindi words, not become pure English sentences.
2. Open with a short, energetic welcome/hook, in {language}, following this exact pattern (write your
   own version of it, don't reuse it word-for-word, but match its language mix precisely):
   "{hook_example}"
3. Deliver the middle section with an anchor's confident, conversational pacing — short punchy
   sentences, occasional rhetorical questions — while preserving every fact, name, and point from the
   original script. Do not drop, invent, or reorder information.
4. Close with a brief, natural sign-off / call-to-action if the script doesn't already end with one.
5. Remove markdown symbols (#, *, emoji) — this is spoken narration, not a written document.

Before answering, check rule 1 again: is your draft actually in {language}, matching the excerpt's
language mix, or did it drift into plain English? Fix it if it drifted.

Return ONLY the final rewritten narration script as plain text. No JSON, no headers, no commentary."""
        raw = await self._generate(prompt, system=ENHANCE_SCRIPT_SYSTEM, json_mode=False, think=False)
        return _strip_think(raw).strip()

    async def translate_script(self, script: str, source_language: str, target_language: str) -> str:
        prompt = f"""Translate this narration script from {source_language} into natural, spoken
{target_language}, the way a confident YouTube reporter/anchor would say it on camera:
---
{script}
---

Rules:
- Translate the FULL script, start to finish. Do not summarize, shorten, or drop any fact, name, or
  point — every section in the original must have a corresponding section in the translation.
- Natural spoken {target_language}, not a stiff word-for-word translation — short, punchy, confident
  anchor delivery.
- Keep proper nouns (brand/app/company names) unchanged.
- Remove markdown symbols (#, *, emoji) — this is spoken narration, not a written document.
- Do not add commentary about the translation itself — only the translated script.

Return ONLY the translated narration script as plain text. No JSON, no headers, no commentary."""
        raw = await self._generate(prompt, system=ENHANCE_SCRIPT_SYSTEM, json_mode=False, think=False)
        return _strip_think(raw).strip()
