#!/usr/bin/env python3
"""
Full pipeline test: Gemini → JSON → Slides with Unsplash photos
Run: python3 scripts/full_test.py
"""
import json, os, sys, urllib.request, subprocess
from pathlib import Path

ROOT = Path(__file__).parent.parent

GEMINI_KEY      = os.environ.get("GEMINI_API_KEY", "")
UNSPLASH_KEY    = os.environ.get("UNSPLASH_ACCESS_KEY", "")
BRAND           = os.environ.get("BRAND_NAME", "YourPage")
GEMINI_URL      = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_KEY}"

PROMPT = """You are the content brain behind India's most viral Instagram pages for students and young professionals.

Your job: write 3 carousel posts that get SAVED, SHARED, and COMMENTED on by 18-26 year olds.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
THE GOLDEN RULE OF EACH SLIDE:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Ask yourself before writing each slide:
"Will someone screenshot THIS ONE SLIDE alone and send it to their best friend?"
If NO → rewrite it.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SLIDE WRITING TECHNIQUES (use across all slides):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

① FACT + EMOTION combo
   BAD:  "Neend zaruri hai"
   GOOD: "6 ghante ki neend ke baad tera IQ temporarily 10 points drop hota hai — aur tu sochta hai normal hai."

② CONTRAST that flips thinking
   BAD:  "Hard work karo"
   GOOD: "Topper 8 ghante padhta hai. Tu bhi 8 ghante padhta hai. Fark kya hai? Topper retrieval practice karta hai, tu sirf re-reading."

③ SPECIFIC NUMBER that shocks
   BAD:  "Bahut log struggle karte hain"
   GOOD: "India mein 93% freshers ka first resume ATS system reject karta hai — bina HR ke dekhne se pehle."

④ NAMED TECHNIQUE that teaches
   BAD:  "Notes banao"
   GOOD: "Feynman Technique: Koi concept seekha? Ek bacche ko samjhao. Jo nahi samjha — wahi gap hai. Fill karo."

⑤ MIRROR LINE — makes them say "ye toh main hun"
   BAD:  "Log procrastinate karte hain"
   GOOD: "Tu kaam shuru karne se pehle playlist set karta hai, desk saaf karta hai, paani laata hai — aur sochta hai 'productive' ho raha hai."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
5-SLIDE STRUCTURE:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SLIDE 1 — HOOK (stop the scroll in 1 second)
  • Use a shocking fact, bold claim, or painful mirror
  • Must create FOMO or self-recognition instantly
  • Examples:
    "Ek galti jo 90% students karte hain aur poori padhai waste ho jaati hai."
    "Tu roz 3 ghante waste karta hai aur tujhe pata bhi nahi — ye raha proof."
    "MIT study: Jo log to-do list banate hain, unka kaam 43% zyada incomplete rehta hai."

SLIDE 2 — PAIN POINT (make them feel seen)
  • Describe the EXACT moment of struggle they face daily
  • Use "tu", "tera", first person — make it personal
  • Should create a "yaar ye toh main hun" moment

SLIDE 3 — THE INSIGHT (the hero slide — most saves happen here)
  • ONE real concept/study/fact they never learned in school
  • MUST include: name of concept + how it works + result/number
  • This is the slide they screenshot and send to friends

SLIDE 4 — ACTION (specific, immediate, doable today)
  • ONE action. Not two. Not "try this or that."
  • Must be doable in next 2 hours
  • Include time/quantity: "Aaj raat 10 min", "Kal subah pehle 5 min mein"

SLIDE 5 — CTA (emotional + clear ask)
  • Connect emotionally first, then ask for save/share/comment
  • Make it feel like: "ye post teri life badal sakti hai agar tune save kiya"
  • Strong examples:
    "Ye woh post hai jo mujhe 3 saal pehle kisi ne dikhaya hota toh... Save kar, apne younger self ke liye."
    "Ek dost hai jise ye chahiye? Tag karo — shayad iska din badal do."
    "Comment karo 'DONE' jab ye try kar lena. Main wait karunga."

MAX 18 WORDS PER SLIDE. Every word must pull its weight.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LANGUAGE STYLE:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Hinglish — natural street-smart tone, jaise best friend baat karta hai
✅ Use: "bhai", "yaar", "dekh", "soch", "seriously", "aur sun"
✅ Real numbers, real study names, real app names
✅ Short punchy lines — no long sentences
❌ Never: "leverage your potential", "paradigm shift", "holistic approach"
❌ Never: "success milegi", "believe in yourself", "har mushkil ka hal hai"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3 PERFECT EXAMPLE SLIDES (reference quality):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[EXAMPLE 1 — Sleep Science]
S1: "Raat 2 baje tak padh ke exam dena? Tu literally apni memory delete kar raha hai."
S2: "Sub raat padhta hai, subah sab bhool jaata hai. Teri notes bhi nahi bachati."
S3: "Sleep Consolidation: Brain sirf neend mein memories hard-disk mein save karta hai. Kam neend = zero retention."
S4: "Aaj raat: 11 baje padhai band. 7 ghante so. Kal wahi revise kar jo raat se pehle padha. Results dekh."
S5: "Ye secret toppers chhupaate hain. Save kar, kal se try kar — aur mujhe bata result."

[EXAMPLE 2 — LinkedIn Job Search]
S1: "0 connections, koi experience nahi — phir bhi LinkedIn se job mili. Ye formula kisi ne nahi bataya."
S2: "100 applications, zero replies. Resume bhejte bhejte thak gaya — par problem resume mein nahi thi."
S3: "LinkedIn Algorithm: Jo log weekly 3 posts karte hain, unke profile views 5x badhte hain. Recruiters inhe dhundhte hain."
S4: "Aaj: LinkedIn pe ek 150-word post likh apni field ki ek learning ke baare mein. Bas. Post kar."
S5: "Ye ek post ne mere dost ko job dilayi. Kisi ko tag karo jise abhi job chahiye."

[EXAMPLE 3 — Procrastination]
S1: "Procrastination laziness nahi hai — ye anxiety hai. Science ne prove kiya. Aur tu khud ko galat blame karta raha."
S2: "Kaam samne rakha hai, phone uthaya — guilt aaya — aur ab aur kaam nahi hoga. Ye loop hai."
S3: "2-Minute Rule (David Allen): Agar kaam 2 min mein ho sakta hai — ABHI karo. Brain ka 'start resistance' khatam hota hai."
S4: "Abhi. Ek kaam jo 2 min mein ho — karo. Phone rakh, timer lagao, shuru kar."
S5: "Comment karo 'DONE' jab kar lo. Main seriously wait karunga."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PICK 3 TOPICS FROM THIS LIST (all different):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Memory & exam performance (Active Recall, Spaced Repetition, Sleep consolidation)
• LinkedIn + personal branding for freshers with 0 experience
• Why 93% resumes get auto-rejected (ATS system + keywords)
• Dopamine detox — phone ne tera focus kyun destroy kiya
• Paise ka psychology — Parkinson's Law, Pay-yourself-first at age 22
• Body language in interviews — what Harvard research says
• How to learn any skill in 20 hours (Josh Kaufman method)
• AI tools (free): ChatGPT, Perplexity, Gamma, Notion AI — specific use cases
• Pomodoro + deep work — why 8 hours of studying beats 14 hours
• 20s mein ki jaane wali 5 career mistakes jo 30s mein pachtati hain

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CAPTION FORMAT:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• 70-90 words, Hinglish
• Line 1: Most shocking fact from the post (pull them in)
• Line 2-3: Brief story or "Maine dekha hai..." personal angle
• Last line: ONE direct question ("Kya tune kabhi ye try kiya?")
• No hashtags in caption body

OUTPUT: ONLY RAW JSON. Zero markdown. Zero explanation.

{
  "posts": [
    {
      "topic": "",
      "title": "",
      "slides": ["slide1", "slide2", "slide3", "slide4", "slide5"],
      "caption": "",
      "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5", "#tag6", "#tag7", "#tag8", "#tag9", "#tag10", "#tag11", "#tag12", "#tag13", "#tag14", "#tag15"]
    }
  ]
}

Generate 3 posts NOW. Match the example quality exactly."""


def call_gemini(prompt: str) -> dict:
    body = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.9, "maxOutputTokens": 8000}
    }).encode()

    req = urllib.request.Request(
        GEMINI_URL,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    print("Calling Gemini API...")
    with urllib.request.urlopen(req, timeout=30) as r:
        resp = json.loads(r.read())

    raw = resp["candidates"][0]["content"]["parts"][0]["text"]
    raw = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        import re
        m = re.search(r'\{[\s\S]*\}', raw)
        if m:
            return json.loads(m.group(0))
        raise


def main():
    if not GEMINI_KEY:
        print("ERROR: GEMINI_API_KEY not set"); sys.exit(1)

    # Call Gemini
    data = call_gemini(PROMPT)
    posts = data.get("posts", [])
    print(f"Gemini generated {len(posts)} posts")

    # Save raw JSON
    out_json = ROOT / "output" / "latest_posts.json"
    out_json.parent.mkdir(exist_ok=True)
    with open(out_json, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print(f"Saved JSON: {out_json}")

    # Print topics
    for i, p in enumerate(posts):
        print(f"  Post {i+1}: {p.get('topic')} — {p.get('title')}")

    # Generate slides
    print("\nGenerating slides...")
    env = os.environ.copy()
    env["UNSPLASH_ACCESS_KEY"] = UNSPLASH_KEY

    result = subprocess.run(
        ["python3", str(ROOT / "scripts" / "generate_slides.py"),
         "--brand", BRAND, "--file", str(out_json)],
        env=env, text=True
    )

    if result.returncode == 0:
        print("\nSUCCESS! Open output/ folder to see your slides.")
        subprocess.run(["open", str(ROOT / "output")])
    else:
        print("ERROR in slide generation")
        sys.exit(1)


if __name__ == "__main__":
    main()
