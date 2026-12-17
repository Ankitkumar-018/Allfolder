# -*- coding: utf-8 -*-
"""
Generates HIMSHIKHAR_2026_Quiz.pptx — a professional quiz deck for the
IIT Mandi HimShikhar 2026 residential program.

Usage:
    ./venv/bin/python generate_quiz.py
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

from quiz_data import TOPICS, QUESTIONS

# ---------------------------------------------------------------- palette --

BG_DARK = RGBColor(0x0A, 0x14, 0x24)
CARD = RGBColor(0x12, 0x1F, 0x38)
CARD_LIGHT = RGBColor(0x1B, 0x2B, 0x4A)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
MUTED = RGBColor(0x9C, 0xAB, 0xC7)
FAINT = RGBColor(0x5B, 0x6B, 0x8A)
GREEN = RGBColor(0x22, 0xC5, 0x5E)
GREEN_DIM = RGBColor(0x14, 0x3A, 0x2B)

TOPIC_COLORS = {
    "Tech": RGBColor(0x3B, 0x82, 0xF6),
    "Science": RGBColor(0x10, 0xB9, 0x81),
    "General Knowledge": RGBColor(0xF5, 0xB9, 0x42),
    "Entrepreneurship": RGBColor(0xFB, 0x92, 0x3C),
}

FONT = "Calibri"

SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

# --------------------------------------------------------------- helpers --

def new_deck():
    prs = Presentation()
    prs.slide_width = SLIDE_W
    prs.slide_height = SLIDE_H
    return prs


def blank_slide(prs):
    layout = prs.slide_layouts[6]  # blank
    return prs.slides.add_slide(layout)


def fill_bg(slide, color):
    bg = slide.background
    bg.fill.solid()
    bg.fill.fore_color.rgb = color


def no_line(shape):
    shape.line.fill.background()


def add_rect(slide, x, y, w, h, color, line=False):
    shp = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, y, w, h)
    shp.fill.solid()
    shp.fill.fore_color.rgb = color
    if not line:
        no_line(shp)
    shp.shadow.inherit = False
    return shp


def add_rounded_rect(slide, x, y, w, h, color, radius=0.06, line=False):
    shp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    try:
        shp.adjustments[0] = radius
    except Exception:
        pass
    shp.fill.solid()
    shp.fill.fore_color.rgb = color
    if not line:
        no_line(shp)
    shp.shadow.inherit = False
    return shp


def add_text(slide, x, y, w, h, text, size, color, bold=False, align=PP_ALIGN.LEFT,
             anchor=MSO_ANCHOR.TOP, font=FONT, italic=False, spacing=None, line_spacing=None):
    box = slide.shapes.add_textbox(x, y, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = 0
    tf.margin_right = 0
    tf.margin_top = 0
    tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.alignment = align
    if line_spacing:
        p.line_spacing = line_spacing
    run = p.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.name = font
    run.font.color.rgb = color
    if spacing is not None:
        _set_letter_spacing(run, spacing)
    return box


def _set_letter_spacing(run, pts):
    """Letter-spacing in points (approx, via OOXML spc attr, x100)."""
    rPr = run._r.get_or_add_rPr()
    rPr.set('spc', str(int(pts * 100)))


def add_mountain_motif(slide, accent):
    """Layered triangle 'peak' silhouette across the bottom of the slide."""
    base_y = Inches(6.35)
    peaks = [
        (Inches(-0.8), Inches(3.6), Inches(1.35), FAINT),
        (Inches(1.9), Inches(4.6), Inches(1.75), CARD_LIGHT),
        (Inches(5.6), Inches(5.4), Inches(2.05), accent),
        (Inches(9.6), Inches(4.2), Inches(1.6), CARD_LIGHT),
        (Inches(11.9), Inches(3.4), Inches(1.3), FAINT),
    ]
    for x, w, h, color in peaks:
        tri = slide.shapes.add_shape(MSO_SHAPE.ISOSCELES_TRIANGLE, x, base_y - h, w, h)
        tri.fill.solid()
        tri.fill.fore_color.rgb = color
        no_line(tri)
        tri.shadow.inherit = False
    add_rect(slide, Inches(0), base_y, SLIDE_W, Inches(1.15), BG_DARK)


def add_footer(slide, label=""):
    add_text(slide, Inches(0.55), Inches(7.14), Inches(6), Inches(0.3),
              "HIMSHIKHAR 2026  ·  IIT Mandi Residential Program", 10, FAINT, font=FONT)
    if label:
        add_text(slide, Inches(10.5), Inches(7.14), Inches(2.3), Inches(0.3),
                  label, 10, FAINT, align=PP_ALIGN.RIGHT, font=FONT)


def topic_pill(slide, topic, x=Inches(0.7), y=Inches(0.55)):
    color = TOPIC_COLORS[topic]
    w = Inches(0.35) + Inches(0.16) * len(topic)
    pill = add_rounded_rect(slide, x, y, w, Inches(0.46), color, radius=0.5)
    tf = pill.text_frame
    tf.margin_left = Emu(0)
    tf.margin_right = Emu(0)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = topic.upper()
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.name = FONT
    r.font.color.rgb = BG_DARK
    return pill


# ----------------------------------------------------------------- slides --

def title_slide(prs):
    s = blank_slide(prs)
    fill_bg(s, BG_DARK)
    add_mountain_motif(s, TOPIC_COLORS["Entrepreneurship"])

    add_text(s, Inches(0), Inches(1.7), SLIDE_W, Inches(0.5),
              "IIT MANDI  ·  RESIDENTIAL PROGRAM", 16, MUTED,
              bold=True, align=PP_ALIGN.CENTER, spacing=2)

    add_text(s, Inches(0), Inches(2.25), SLIDE_W, Inches(1.4),
              "HIMSHIKHAR 2026", 60, WHITE, bold=True, align=PP_ALIGN.CENTER)

    add_text(s, Inches(0), Inches(3.35), SLIDE_W, Inches(0.9),
              "QUIZ NIGHT", 34, TOPIC_COLORS["General Knowledge"], bold=True,
              align=PP_ALIGN.CENTER, spacing=3)

    add_text(s, Inches(0), Inches(4.35), SLIDE_W, Inches(0.5),
              "Tech  ·  Science  ·  General Knowledge  ·  Entrepreneurship", 18,
              MUTED, align=PP_ALIGN.CENTER)
    return s


def rules_slide(prs):
    s = blank_slide(prs)
    fill_bg(s, BG_DARK)
    add_text(s, Inches(0.9), Inches(0.65), Inches(10), Inches(0.8),
              "How Tonight Works", 34, WHITE, bold=True)
    add_rect(s, Inches(0.9), Inches(1.45), Inches(2.2), Pt(4), TOPIC_COLORS["Tech"])

    rules = [
        ("4 Rounds", "One round each for Tech, Science, General Knowledge, and Entrepreneurship — 10 questions per round."),
        ("Multiple Choice", "Every question has four options (A–D). Lock in one answer before time's up."),
        ("Score", "1 point for each correct answer. Highest total score across all 4 rounds wins."),
        ("Answer Reveal", "The correct answer — with a quick fun fact — is shown right after each question."),
        ("Play Fair", "No phones, no searching online. Trust what you know!"),
    ]
    y = Inches(1.9)
    for i, (head, body) in enumerate(rules):
        add_rounded_rect(s, Inches(0.9), y, Inches(0.5), Inches(0.5),
                          list(TOPIC_COLORS.values())[i % 4], radius=0.5)
        add_text(s, Inches(0.9), y, Inches(0.5), Inches(0.5), str(i + 1), 18,
                  BG_DARK, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
        add_text(s, Inches(1.65), y - Inches(0.02), Inches(3), Inches(0.5), head, 18, WHITE, bold=True)
        add_text(s, Inches(1.65), y + Inches(0.42), Inches(10.5), Inches(0.55), body, 14, MUTED)
        y += Inches(1.02)

    add_footer(s)
    return s


def divider_slide(prs, topic, round_no):
    s = blank_slide(prs)
    fill_bg(s, BG_DARK)
    accent = TOPIC_COLORS[topic]
    add_mountain_motif(s, accent)

    add_text(s, Inches(0), Inches(2.15), SLIDE_W, Inches(0.5),
              f"ROUND {round_no} OF 4", 16, accent, bold=True, align=PP_ALIGN.CENTER, spacing=3)
    add_text(s, Inches(0), Inches(2.7), SLIDE_W, Inches(1.3),
              topic.upper(), 52, WHITE, bold=True, align=PP_ALIGN.CENTER)
    add_text(s, Inches(0), Inches(3.85), SLIDE_W, Inches(0.5),
              "10 Questions", 18, MUTED, align=PP_ALIGN.CENTER)
    return s


def question_slide(prs, topic, q_no, total, item):
    s = blank_slide(prs)
    fill_bg(s, BG_DARK)
    accent = TOPIC_COLORS[topic]

    topic_pill(s, topic)
    add_text(s, Inches(10.3), Inches(0.58), Inches(2.5), Inches(0.4),
              f"QUESTION {q_no} / {total}", 14, MUTED, bold=True, align=PP_ALIGN.RIGHT)

    add_rect(s, Inches(0.7), Inches(1.25), Inches(11.9), Pt(2.5), CARD_LIGHT)

    add_text(s, Inches(0.7), Inches(1.65), Inches(11.9), Inches(1.7),
              item["q"], 26, WHITE, bold=True, line_spacing=1.15)

    labels = ["A", "B", "C", "D"]
    col_w = Inches(5.75)
    row_h = Inches(1.05)
    gap_x = Inches(0.4)
    gap_y = Inches(0.3)
    start_x = Inches(0.7)
    start_y = Inches(4.2)

    for i, opt in enumerate(item["options"]):
        r, c = divmod(i, 2)
        x = start_x + c * (col_w + gap_x)
        y = start_y + r * (row_h + gap_y)
        card = add_rounded_rect(s, x, y, col_w, row_h, CARD, radius=0.12)
        badge = slide_badge(s, x + Inches(0.22), y + Inches(0.22), labels[i], accent)
        add_text(s, x + Inches(0.95), y, col_w - Inches(1.15), row_h, opt, 16,
                  WHITE, anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.05)

    add_footer(s, label=topic)
    return s


def slide_badge(slide, x, y, letter, color):
    b = slide.shapes.add_shape(MSO_SHAPE.OVAL, x, y, Inches(0.6), Inches(0.6))
    b.fill.solid()
    b.fill.fore_color.rgb = color
    no_line(b)
    b.shadow.inherit = False
    tf = b.text_frame
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = Emu(0)
    tf.margin_right = Emu(0)
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = letter
    r.font.size = Pt(20)
    r.font.bold = True
    r.font.name = FONT
    r.font.color.rgb = BG_DARK
    return b


def answer_slide(prs, topic, q_no, total, item):
    s = blank_slide(prs)
    fill_bg(s, BG_DARK)
    accent = TOPIC_COLORS[topic]

    topic_pill(s, topic)
    add_text(s, Inches(10.0), Inches(0.58), Inches(2.8), Inches(0.4),
              f"ANSWER  {q_no} / {total}", 14, GREEN, bold=True, align=PP_ALIGN.RIGHT)

    add_text(s, Inches(0.7), Inches(1.2), Inches(11.9), Inches(1.0),
              item["q"], 19, MUTED, line_spacing=1.1)

    labels = ["A", "B", "C", "D"]
    col_w = Inches(5.75)
    row_h = Inches(0.95)
    gap_x = Inches(0.4)
    gap_y = Inches(0.25)
    start_x = Inches(0.7)
    start_y = Inches(2.35)

    for i, opt in enumerate(item["options"]):
        r, c = divmod(i, 2)
        x = start_x + c * (col_w + gap_x)
        y = start_y + r * (row_h + gap_y)
        is_correct = (i == item["answer"])
        bg = GREEN_DIM if is_correct else CARD
        card = add_rounded_rect(s, x, y, col_w, row_h, bg, radius=0.12)
        if is_correct:
            card.line.color.rgb = GREEN
            card.line.width = Pt(1.5)
        badge_color = GREEN if is_correct else FAINT
        slide_badge(s, x + Inches(0.2), y + Inches(0.17), labels[i], badge_color)
        text_color = WHITE if is_correct else FAINT
        add_text(s, x + Inches(0.9), y, col_w - Inches(1.5), row_h, opt, 15,
                  text_color, bold=is_correct, anchor=MSO_ANCHOR.MIDDLE, line_spacing=1.0)
        if is_correct:
            add_text(s, x + col_w - Inches(0.55), y, Inches(0.5), row_h, "✓", 22,
                      GREEN, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)

    fact_y = Inches(5.15)
    fact_box = add_rounded_rect(s, Inches(0.7), fact_y, Inches(11.9), Inches(1.35), CARD_LIGHT, radius=0.1)
    add_text(s, Inches(1.05), fact_y + Inches(0.18), Inches(2), Inches(0.35),
              "DID YOU KNOW?", 12, accent, bold=True, spacing=1.5)
    add_text(s, Inches(1.05), fact_y + Inches(0.55), Inches(11.2), Inches(0.7),
              item["fact"], 14, MUTED, line_spacing=1.15)

    add_footer(s, label=topic)
    return s


def closing_slide(prs):
    s = blank_slide(prs)
    fill_bg(s, BG_DARK)
    add_mountain_motif(s, TOPIC_COLORS["Science"])

    add_text(s, Inches(0), Inches(2.3), SLIDE_W, Inches(1.0),
              "THANK YOU", 48, WHITE, bold=True, align=PP_ALIGN.CENTER)
    add_text(s, Inches(0), Inches(3.35), SLIDE_W, Inches(0.6),
              "That's a wrap on HIMSHIKHAR 2026 Quiz Night", 18, MUTED, align=PP_ALIGN.CENTER)
    add_text(s, Inches(0), Inches(3.9), SLIDE_W, Inches(0.5),
              "IIT Mandi  ·  Kamand Valley, Himachal Pradesh", 14, FAINT, align=PP_ALIGN.CENTER)
    return s


# ------------------------------------------------------------------- main --

def build():
    prs = new_deck()

    title_slide(prs)
    rules_slide(prs)

    for round_no, topic in enumerate(TOPICS, start=1):
        divider_slide(prs, topic, round_no)
        items = QUESTIONS[topic]
        total = len(items)
        for i, item in enumerate(items, start=1):
            question_slide(prs, topic, i, total, item)
            answer_slide(prs, topic, i, total, item)

    closing_slide(prs)

    out_path = "HIMSHIKHAR_2026_Quiz.pptx"
    prs.save(out_path)
    print(f"Saved {out_path} with {len(prs.slides)} slides")


if __name__ == "__main__":
    build()
