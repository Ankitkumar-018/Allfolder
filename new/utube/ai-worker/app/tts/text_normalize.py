import re

_NUM = r"[\d,]+(?:\.\d+)?"
_RUPEE_RANGE_RE = re.compile(rf"₹\s?({_NUM})\s*-\s*(?:₹\s?)?({_NUM})")
_DOLLAR_RANGE_RE = re.compile(rf"\$\s?({_NUM})\s*-\s*(?:\$\s?)?({_NUM})")
_RUPEE_RE = re.compile(rf"₹\s?({_NUM})")
_DOLLAR_RE = re.compile(rf"\$\s?({_NUM})")
_PERCENT_RE = re.compile(r"(\d)\s?%")
_MARKDOWN_RE = re.compile(r"[*_`#]+")


def _indian_grouping_to_words(n: int) -> str:
    """Convert an integer to the lakh/crore grouping Indians actually say aloud
    (e.g. 232750 -> "2 lakh 32 thousand 750"), instead of a TTS engine reading
    digit-by-digit or in Western thousand/million groups."""
    if n == 0:
        return "zero"

    parts = []
    crore, n = divmod(n, 10_000_000)
    if crore:
        parts.append(f"{crore} crore")
    lakh, n = divmod(n, 100_000)
    if lakh:
        parts.append(f"{lakh} lakh")
    thousand, n = divmod(n, 1_000)
    if thousand:
        parts.append(f"{thousand} thousand")
    if n:
        parts.append(str(n))
    return " ".join(parts)


def _rupee_replacer(match: re.Match) -> str:
    raw = match.group(1).replace(",", "")
    whole_str, _, frac_str = raw.partition(".")
    words = _indian_grouping_to_words(int(whole_str))
    result = f"{words} rupees"
    if frac_str and int(frac_str) > 0:
        result += f" and {int(frac_str)} paise"
    return result


def _dollar_replacer(match: re.Match) -> str:
    raw = match.group(1).replace(",", "")
    whole_str, _, frac_str = raw.partition(".")
    whole = int(whole_str)
    if frac_str:
        cents = int(frac_str.ljust(2, "0")[:2])
        if cents:
            return f"{whole} dollars and {cents} cents"
    return f"{whole} dollars"


def _rupee_range_replacer(match: re.Match) -> str:
    a = _indian_grouping_to_words(int(match.group(1).replace(",", "").split(".")[0]))
    b = _indian_grouping_to_words(int(match.group(2).replace(",", "").split(".")[0]))
    return f"{a} to {b} rupees"


def _dollar_range_replacer(match: re.Match) -> str:
    a = int(match.group(1).replace(",", "").split(".")[0])
    b = int(match.group(2).replace(",", "").split(".")[0])
    return f"{a} to {b} dollars"


def normalize_currency_for_speech(text: str) -> str:
    """Rewrite currency/percent/markdown notation into words for TTS input
    only — the stored narration and on-screen slide text are never touched,
    only the copy handed to the TTS engine right before synthesis.

    Ranges (e.g. "$68-$70", "₹2,28,000-2,30,300") are handled before single
    values, since the second number in a range often drops the currency
    symbol and would otherwise be read digit-by-digit.

    Narration is sliced verbatim from the original script (by design — see
    the boundary-phrase splitting in ollama_provider.py), so markdown
    decoration like "**bold**" from the source script survives into the
    narration text. Without stripping it here, engines like Kokoro/Piper
    read the literal asterisks aloud ("asterisk asterisk")."""
    text = _MARKDOWN_RE.sub("", text)
    text = _RUPEE_RANGE_RE.sub(_rupee_range_replacer, text)
    text = _DOLLAR_RANGE_RE.sub(_dollar_range_replacer, text)
    text = _RUPEE_RE.sub(_rupee_replacer, text)
    text = _DOLLAR_RE.sub(_dollar_replacer, text)
    text = _PERCENT_RE.sub(r"\1 percent", text)
    return text
