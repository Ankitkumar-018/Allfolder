#!/usr/bin/env python3
"""Quick test — generates sample slides without needing Gemini."""
import json, sys, subprocess
from pathlib import Path

SAMPLE = {
  "posts": [
    {
      "topic": "Morning Routine",
      "title": "5 AM Club ka Secret",
      "slides": [
        "Successful log *5 AM* pe uthte hain — aur tu abhi bhi 9 baje uth raha hai.",
        "Late uthna = *reaction mode* mein rehna. Tu kabhi ahead nahi aa payega.",
        "Subah ka *pehla ghanta* sirf tera hota hai — koi distraction nahi.",
        "Kal se ek kaam: *phone mat dekh* uthne ke baad 30 min tak.",
        "*Follow karo* daily growth ke liye — aur share karo ek dost ke saath."
      ],
      "caption": "5 AM ka alarm sun ke darr lagta hai? Lekin jo log apni life change karna chahte hain, woh yahaan se start karte hain. Pehle 30 din mushkil honge, phir yahi teri superpower ban jaayegi. Kal try karo. #MorningRoutine #5AMClub",
      "hashtags": [
        "#MorningRoutine", "#5AMClub", "#Discipline", "#SelfImprovement",
        "#StudentLife", "#Productivity", "#Habits", "#Focus",
        "#Motivation", "#Growth", "#Success", "#HinglishMotivation",
        "#DailyHabits", "#MindsetShift", "#CareerGrowth"
      ]
    }
  ]
}

script = Path(__file__).parent / "generate_slides.py"
result = subprocess.run(
    ["python3", str(script), "--brand", "TestPage", "--post-index", "0"],
    input=json.dumps(SAMPLE),
    text=True, capture_output=True
)
print(result.stdout)
if result.stderr:
    print("STDERR:", result.stderr)
print("\nTest complete. Check output/post_01/")
