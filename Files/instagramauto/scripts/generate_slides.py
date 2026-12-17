#!/usr/bin/env python3
"""
Instagram Carousel Slide Generator — Unsplash Photo Background
Input:  JSON from stdin or --file flag
Output: PNG files in ./output/<post_id>/slide_1..5.png
"""
from __future__ import annotations
import sys
import json
import os
import re
import argparse
import urllib.request
import urllib.parse
import urllib.error
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

# ── Canvas settings ───────────────────────────────────────────────────────────
WIDTH, HEIGHT  = 1080, 1080
TEXT_COLOR     = (255, 255, 255)
HIGHLIGHT_BG   = (255, 204, 0)
HIGHLIGHT_FG   = (0, 0, 0)
BRAND_COLOR    = (255, 204, 0)
OVERLAY_DARK   = (0, 0, 0, 175)   # dark overlay opacity (0-255)

MARGIN         = 80
LINE_SPACING   = 1.45
MAX_FONT_SIZE  = 76
MIN_FONT_SIZE  = 34

OUTPUT_DIR     = Path(__file__).parent.parent / "output"
CACHE_DIR      = Path(__file__).parent.parent / ".photo_cache"

# ── Unsplash ──────────────────────────────────────────────────────────────────
UNSPLASH_KEY   = os.environ.get("UNSPLASH_ACCESS_KEY", "")
UNSPLASH_API   = "https://api.unsplash.com/photos/random"

# Fallback solid color per topic keyword when no key / network down
FALLBACK_COLORS = [
    (15, 15, 35),   # deep navy
    (20, 10, 30),   # dark purple
    (10, 25, 20),   # forest dark
    (30, 10, 10),   # dark maroon
    (10, 20, 35),   # midnight blue
]

# ── Font loading ──────────────────────────────────────────────────────────────
FONT_PATHS = [
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/Library/Fonts/Arial Bold.ttf",
]

def load_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_PATHS:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()


# ── Unsplash photo fetch ──────────────────────────────────────────────────────
def fetch_unsplash_photo(query: str, post_id: str) -> Image.Image | None:
    """Download a relevant photo from Unsplash (cached per post_id)."""
    CACHE_DIR.mkdir(exist_ok=True)
    cache_file = CACHE_DIR / f"{post_id}.jpg"

    if cache_file.exists():
        print(f"  [photo] Using cached: {cache_file.name}")
        return Image.open(cache_file).convert("RGB")

    if not UNSPLASH_KEY:
        print("  [photo] UNSPLASH_ACCESS_KEY not set — using fallback color")
        return None

    try:
        keywords = query.lower().replace("&", "").replace("-", " ")

        # Map Hinglish/topic keywords → clean English Unsplash queries
        mapping = [
            ("dopamine",        "phone addiction brain"),
            ("resume",          "professional office laptop"),
            ("ats",             "professional office resume"),
            ("linkedin",        "professional networking handshake"),
            ("procrastinat",    "focused person working desk"),
            ("sleep",           "sleep night bedroom calm"),
            ("memory",          "brain study books"),
            ("discipline",      "athlete training focus dark"),
            ("productivity",    "desk workspace minimal"),
            ("success",         "mountain peak sunrise winner"),
            ("confidence",      "person standing bold city"),
            ("focus",           "person concentrating desk"),
            ("habits",          "morning routine sunrise"),
            ("time",            "clock hourglass time"),
            ("career",          "office professional growth"),
            ("student",         "student studying books library"),
            ("ai ",             "technology artificial intelligence"),
            ("money",           "coins savings finance"),
            ("skill",           "learning growth hands craft"),
            ("parkinson",       "money wallet finance"),
            ("paise",           "coins money savings"),
            ("body language",   "confident pose interview"),
            ("interview",       "professional interview handshake"),
        ]
        search_query = "motivation success dark"  # default
        for k, v in mapping:
            if k in keywords:
                search_query = v
                break

        # Try up to 3 different queries if needed
        fallback_queries = [search_query, "motivation dark minimal", "person success goal"]
        photo_url = None

        for attempt_query in fallback_queries:
            params = urllib.parse.urlencode({
                "query": attempt_query,
                "orientation": "squarish",
                "content_filter": "high",
            })
            api_url = f"{UNSPLASH_API}?{params}"
            req = urllib.request.Request(api_url, headers={
                "Authorization": f"Client-ID {UNSPLASH_KEY}",
                "Accept-Version": "v1",
            })
            try:
                with urllib.request.urlopen(req, timeout=8) as resp:
                    data = json.loads(resp.read())
                photo_url = data["urls"]["regular"]
                break
            except Exception:
                continue

        if not photo_url:
            raise Exception("All Unsplash queries failed")

        print(f"  [photo] Downloading: {photo_url[:60]}...")
        with urllib.request.urlopen(photo_url, timeout=15) as r:
            raw = r.read()
        with open(cache_file, "wb") as f:
            f.write(raw)

        return Image.open(cache_file).convert("RGB")

    except Exception as e:
        print(f"  [photo] Fetch failed ({e}) — using fallback color")
        return None


def make_background(topic: str, post_id: str, post_index: int) -> Image.Image:
    """Return 1080x1080 background: Unsplash photo (blurred+dark) or fallback."""
    photo = fetch_unsplash_photo(topic, post_id)

    if photo:
        # Crop to square from center
        w, h = photo.size
        side  = min(w, h)
        left  = (w - side) // 2
        top   = (h - side) // 2
        photo = photo.crop((left, top, left + side, top + side))
        photo = photo.resize((WIDTH, HEIGHT), Image.LANCZOS)

        # Slight blur so text pops
        photo = photo.filter(ImageFilter.GaussianBlur(radius=2))

        # Dark overlay
        overlay = Image.new("RGBA", (WIDTH, HEIGHT), OVERLAY_DARK)
        base    = photo.convert("RGBA")
        base.alpha_composite(overlay)
        return base.convert("RGB")

    # Fallback: deep solid color
    color = FALLBACK_COLORS[post_index % len(FALLBACK_COLORS)]
    return Image.new("RGB", (WIDTH, HEIGHT), color)


# ── Text utilities ────────────────────────────────────────────────────────────
HIGHLIGHT_RE = re.compile(r"\*([^*]+)\*")

def parse_segments(text: str) -> list[tuple[str, bool]]:
    segments, last = [], 0
    for m in HIGHLIGHT_RE.finditer(text):
        if m.start() > last:
            segments.append((text[last:m.start()], False))
        segments.append((m.group(1), True))
        last = m.end()
    if last < len(text):
        segments.append((text[last:], False))
    return segments or [(text, False)]


def wrap_plain(draw, text: str, font, max_w: int) -> list[str]:
    words, lines, line = text.split(), [], []
    for word in words:
        test = " ".join(line + [word])
        if draw.textlength(test, font=font) <= max_w:
            line.append(word)
        else:
            if line:
                lines.append(" ".join(line))
            line = [word]
    if line:
        lines.append(" ".join(line))
    return lines


def best_font(draw, text: str, max_w: int, max_h: int) -> ImageFont.FreeTypeFont:
    clean = text.replace("*", "")
    for size in range(MAX_FONT_SIZE, MIN_FONT_SIZE - 1, -2):
        font   = load_font(size)
        lines  = wrap_plain(draw, clean, font, max_w)
        line_h = int(size * LINE_SPACING)
        if line_h * len(lines) <= max_h:
            return font
    return load_font(MIN_FONT_SIZE)


def draw_shadow(draw, text, font, x, y, offset=3):
    draw.text((x + offset, y + offset), text, font=font, fill=(0, 0, 0, 180))


def draw_text_centered(draw, text: str, font, y_center: int):
    max_w   = WIDTH - 2 * MARGIN
    PAD     = 10
    has_hl  = "*" in text

    if not has_hl:
        lines  = wrap_plain(draw, text, font, max_w)
        line_h = int(font.size * LINE_SPACING)
        y      = y_center - (line_h * len(lines)) // 2
        for ln in lines:
            w = draw.textlength(ln, font=font)
            x = (WIDTH - w) / 2
            draw_shadow(draw, ln, font, x, y)
            draw.text((x, y), ln, font=font, fill=TEXT_COLOR)
            y += line_h
        return

    # Highlighted path
    tokens = []
    for chunk, hl in parse_segments(text):
        for w in chunk.split():
            tokens.append((w, hl))

    lines, cur, cur_w = [], [], 0
    for word, hl in tokens:
        ww = draw.textlength(word + " ", font=font)
        if cur_w + ww > max_w and cur:
            lines.append(cur)
            cur, cur_w = [(word, hl)], ww
        else:
            cur.append((word, hl))
            cur_w += ww
    if cur:
        lines.append(cur)

    line_h = int(font.size * LINE_SPACING)
    y      = y_center - (line_h * len(lines)) // 2

    for ln in lines:
        line_text = " ".join(w for w, _ in ln)
        line_w    = draw.textlength(line_text, font=font)
        x         = (WIDTH - line_w) / 2

        for i, (word, hl) in enumerate(ln):
            spc    = " " if i < len(ln) - 1 else ""
            wtext  = word + spc
            ww     = draw.textlength(wtext, font=font)
            if hl:
                draw.rectangle(
                    [x - PAD // 2, y - 2, x + ww + PAD // 2, y + font.size + PAD],
                    fill=HIGHLIGHT_BG,
                )
                draw.text((x, y), wtext, font=font, fill=HIGHLIGHT_FG)
            else:
                draw_shadow(draw, wtext, font, x, y)
                draw.text((x, y), wtext, font=font, fill=TEXT_COLOR)
            x += ww
        y += line_h


# ── Slide builder ─────────────────────────────────────────────────────────────
def make_slide(slide_text: str, slide_num: int, total: int,
               brand: str, title: str, topic: str,
               post_id: str, post_index: int, out_path: Path):

    # Background
    bg   = make_background(topic, post_id, post_index)
    img  = bg.copy()
    draw = ImageDraw.Draw(img, "RGBA")

    # Top vignette
    for i in range(160):
        alpha = int(140 * (1 - i / 160))
        draw.rectangle([0, i, WIDTH, i + 1], fill=(0, 0, 0, alpha))

    # Bottom vignette (stronger — for title text readability)
    for i in range(200):
        alpha = int(200 * (i / 200))
        draw.rectangle([0, HEIGHT - 200 + i, WIDTH, HEIGHT - 199 + i],
                       fill=(0, 0, 0, alpha))

    # Slide counter — top left
    num_font = load_font(28)
    draw.text((MARGIN, 40), f"{slide_num} / {total}",
              font=num_font, fill=(200, 200, 200))

    # Brand — top right
    bw = draw.textlength(f"@{brand}", font=num_font)
    draw.text((WIDTH - MARGIN - bw, 40), f"@{brand}",
              font=num_font, fill=BRAND_COLOR)

    # Main text — vertically centered
    text_area_h = HEIGHT - 300
    font = best_font(draw, slide_text, WIDTH - 2 * MARGIN, text_area_h)
    draw_text_centered(draw, slide_text, font, y_center=HEIGHT // 2 - 20)

    # Title — bottom
    title_font = load_font(30)
    tw = draw.textlength(title, font=title_font)
    draw.text(((WIDTH - tw) / 2, HEIGHT - 90), title,
              font=title_font, fill=(200, 200, 200))

    # Yellow accent line at very bottom
    draw.rectangle([0, HEIGHT - 6, WIDTH, HEIGHT], fill=BRAND_COLOR)

    # Left accent bar (thin)
    draw.rectangle([0, 0, 5, HEIGHT], fill=BRAND_COLOR)

    final = img.convert("RGB")
    final.save(out_path, "PNG", optimize=True)
    print(f"  Saved: {out_path.name}")


# ── Post processor ────────────────────────────────────────────────────────────
def process_post(post: dict, brand: str, post_index: int):
    post_id = f"post_{post_index + 1:02d}"
    slides  = post.get("slides", [])
    title   = post.get("title", "")
    topic   = post.get("topic", "")

    out_dir = OUTPUT_DIR / post_id
    out_dir.mkdir(parents=True, exist_ok=True)

    with open(out_dir / "meta.json", "w") as f:
        json.dump({
            "topic": topic, "title": title,
            "caption": post.get("caption", ""),
            "hashtags": post.get("hashtags", []),
        }, f, indent=2, ensure_ascii=False)

    print(f"\n[{post_id}] {topic} — {len(slides)} slides")
    for i, text in enumerate(slides, 1):
        make_slide(text, i, len(slides), brand, title, topic,
                   post_id, post_index, out_dir / f"slide_{i}.png")

    return out_dir


# ── Entry point ───────────────────────────────────────────────────────────────
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--file")
    parser.add_argument("--brand", default="YourPage")
    parser.add_argument("--post-index", type=int, default=None)
    args = parser.parse_args()

    data = json.load(open(args.file)) if args.file else json.load(sys.stdin)
    posts = data.get("posts", [])
    if not posts:
        print("No posts found.", file=sys.stderr)
        sys.exit(1)

    if args.post_index is not None:
        process_post(posts[args.post_index], args.brand, args.post_index)
    else:
        for i, post in enumerate(posts):
            process_post(post, args.brand, i)

    print("\nDone. Check ./output/ folder.")

if __name__ == "__main__":
    main()
