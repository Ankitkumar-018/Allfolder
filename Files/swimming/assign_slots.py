import csv
from collections import defaultdict

# Schedule extracted from the image
# Format: (gender, track) -> list of (time_slot, day)
BOYS = "Boys"
GIRLS = "Girls"
EVB = "Entrepreneurship & Venture Building"
SDAI = "Software Development with AI"
AGENTIC = "Agentic AI Systems"
AIML = "AI & Machine Learning"
DS = "Data Science"

schedule = {
    # Boys morning slot: 06:00 AM – 06:30 AM
    # Girls slots: 06:30–07:00, 07:00–07:30, 07:30–08:00
    # Boys evening slots: 08:00–08:30, 08:30–09:00, 09:00–09:30, 09:30–10:00

    (BOYS, EVB): [
        ("06:00 AM – 06:30 AM", "Monday"),
        ("06:00 AM – 06:30 AM", "Sunday"),
        ("08:00 PM – 08:30 PM", "Monday"),
        ("08:30 PM – 09:00 PM", "Thursday"),
        ("09:00 PM – 09:30 PM", "Wednesday"),
        ("09:00 PM – 09:30 PM", "Saturday"),
    ],
    (BOYS, SDAI): [
        ("06:00 AM – 06:30 AM", "Wednesday"),
        ("08:00 PM – 08:30 PM", "Wednesday"),
        ("08:00 PM – 08:30 PM", "Sunday"),
        ("08:30 PM – 09:00 PM", "Monday"),
        ("09:00 PM – 09:30 PM", "Thursday"),
        ("09:30 PM – 10:00 PM", "Friday"),
    ],
    (BOYS, AGENTIC): [
        ("06:00 AM – 06:30 AM", "Thursday"),
        ("08:00 PM – 08:30 PM", "Thursday"),
        ("08:30 PM – 09:00 PM", "Wednesday"),
        ("08:30 PM – 09:00 PM", "Sunday"),
        ("09:00 PM – 09:30 PM", "Monday"),
        ("09:00 PM – 09:30 PM", "Friday"),
        ("09:30 PM – 10:00 PM", "Saturday"),
    ],
    (BOYS, AIML): [
        ("06:00 AM – 06:30 AM", "Friday"),
        ("08:00 PM – 08:30 PM", "Friday"),
        ("08:30 PM – 09:00 PM", "Saturday"),
        ("09:00 PM – 09:30 PM", "Sunday"),
        ("09:30 PM – 10:00 PM", "Monday"),
        ("09:30 PM – 10:00 PM", "Thursday"),
    ],
    (BOYS, DS): [
        ("06:00 AM – 06:30 AM", "Saturday"),
        ("08:00 PM – 08:30 PM", "Saturday"),
        ("08:30 PM – 09:00 PM", "Friday"),
        ("09:30 PM – 10:00 PM", "Wednesday"),
        ("09:30 PM – 10:00 PM", "Sunday"),
    ],
    (GIRLS, EVB): [
        ("06:30 AM – 07:00 AM", "Monday"),
        ("06:30 AM – 07:00 AM", "Sunday"),
        ("07:00 AM – 07:30 AM", "Thursday"),
        ("07:30 AM – 08:00 AM", "Wednesday"),
        ("07:30 AM – 08:00 AM", "Saturday"),
    ],
    (GIRLS, SDAI): [
        ("06:30 AM – 07:00 AM", "Wednesday"),
        ("07:00 AM – 07:30 AM", "Monday"),
        ("07:00 AM – 07:30 AM", "Sunday"),
        ("07:30 AM – 08:00 AM", "Thursday"),
    ],
    (GIRLS, AGENTIC): [
        ("06:30 AM – 07:00 AM", "Thursday"),
        ("07:00 AM – 07:30 AM", "Wednesday"),
        ("07:30 AM – 08:00 AM", "Monday"),
        ("07:30 AM – 08:00 AM", "Friday"),
    ],
    (GIRLS, AIML): [
        # Only 2 slots available in the schedule for Girls-AI&ML
        ("06:30 AM – 07:00 AM", "Friday"),
        ("07:00 AM – 07:30 AM", "Saturday"),
    ],
    (GIRLS, DS): [
        ("06:30 AM – 07:00 AM", "Saturday"),
        ("07:00 AM – 07:30 AM", "Friday"),
        ("07:30 AM – 08:00 AM", "Sunday"),
    ],
}

# Track usage count per slot for round-robin load balancing
slot_usage = defaultdict(int)

def assign_slots(gender, track, num_slots=3):
    key = (gender, track)
    available = schedule.get(key, [])
    if not available:
        return []
    # Pick least-used slots first for even distribution
    sorted_slots = sorted(available, key=lambda s: slot_usage[s])
    selected = sorted_slots[:num_slots]
    for slot in selected:
        slot_usage[slot] += 1
    return selected

input_path = "/Users/inno/Desktop/swimming/Swimming Slots Updated - Sheet1.csv"
output_path = "/Users/inno/Desktop/swimming/Swimming Slots Assigned.csv"

rows = []
with open(input_path, "r", encoding="utf-8-sig") as f:
    reader = csv.reader(f)
    headers = next(reader)
    rows = list(reader)

# Ensure headers have Time and Day columns (F=index 5, G=index 6)
while len(headers) < 7:
    headers.append("")
headers[5] = "Swimming Time"
headers[6] = "Swimming Day"
# Remove trailing empty columns
headers = [h for h in headers if h.strip() != ""] + [""] * max(0, 7 - len([h for h in headers if h.strip() != ""]))
# Simpler: just ensure exactly 7 named columns
headers = ["Name", "Mobile Number", "Registered Email Id", "Gender", "Track", "Swimming Time", "Swimming Day"]

no_match = []
output_rows = []

for row in rows:
    # Pad row to 7 columns
    while len(row) < 7:
        row.append("")

    gender = row[3].strip()
    track = row[4].strip()

    slots = assign_slots(gender, track, 3)

    if not slots:
        no_match.append((row[0], gender, track))
        row[5] = "N/A"
        row[6] = "N/A"
    else:
        row[5] = " | ".join(s[0] for s in slots)
        row[6] = " | ".join(s[1] for s in slots)

    output_rows.append(row[:7])

with open(output_path, "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(headers)
    writer.writerows(output_rows)

print(f"Done! Processed {len(output_rows)} students → {output_path}")

if no_match:
    print(f"\nStudents with no matching slot ({len(no_match)}):")
    for name, g, t in no_match:
        print(f"  {name} | {g} | {t}")

print("\nSlot load distribution:")
for (time, day), count in sorted(slot_usage.items(), key=lambda x: (-x[1], x[0])):
    print(f"  {time:30s} {day:10s}  →  {count} students")
