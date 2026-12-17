# WhatsApp Automation — Node.js + Puppeteer + Google Sheets

Sends personalized WhatsApp messages to students in bulk.  
Session is saved after the **first QR scan** — no scan needed on subsequent runs.

---

## Project Structure

```
whatsapp-automation/
├── index.js          ← main script
├── extract-members.js← group member extractor
├── sheets.js         ← Google Sheets reader
├── package.json
├── .env              ← your secrets (copy from .env.example)
├── credentials.json  ← Google service account key (you create this)
├── whatsapp_session/ ← auto-created; stores your WA login session
└── exports/          ← contact CSVs saved here after extraction
```

---

## Step-by-Step Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set up Google Sheets API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or use existing)
3. Enable **Google Sheets API** → APIs & Services → Enable APIs → search "Sheets"
4. Go to **Credentials** → Create Credentials → **Service Account**
5. Give it any name, click Done
6. Click the service account → **Keys** tab → Add Key → JSON → Download
7. Rename the downloaded file to **`credentials.json`** and place it in this folder

### 3. Share your Google Sheet with the service account
1. Open your Google Sheet
2. Click **Share**
3. Paste the service account email (found inside `credentials.json` as `"client_email"`)
4. Give **Viewer** access → Done

### 4. Set up your Google Sheet

Make sure **Row 1** is a header row and data starts from **Row 2**:

| A (Name) | B (Number)   | C (Time)   | D (Status)  |
|----------|--------------|------------|-------------|
| Neeti    | 918435919484 | 3:00 PM    |             |
| Ankit    | 919876543210 | 3:30 PM    |             |
| Priya    | 918765432109 | 4:00 PM    |             |

- **Name** — student's first name (used in the message greeting)
- **Number** — phone number **with country code**, no `+` or spaces. India: `91` + 10-digit number
- **Time** — interview slot (e.g. `3:00 PM`) — injected into the message
- **Status** — leave **blank**; the bot fills this automatically after each send

The bot auto-fills **Status** as:
- `Sent ✅` — message delivered successfully
- `Failed ❌ - <reason>` — something went wrong
- On re-run, rows already marked `Sent ✅` are **automatically skipped**

### 5. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env` and fill in:
```
SPREADSHEET_ID=your_spreadsheet_id_here
SHEET_RANGE=Sheet1!A2:C
MSG_DELAY_MS=5000
```

Your Spreadsheet ID is the part of the URL between `/d/` and `/edit`:  
`https://docs.google.com/spreadsheets/d/`**`THIS_IS_THE_ID`**`/edit`

### 6. Run the bot

**Send bulk messages (main bot):**
```bash
npm start
```

**List all WhatsApp groups you're in:**
```bash
npm run list-groups
```

**Extract members from a group:**
```bash
npm run extract
```

**Send Himshikhar community join message from CSV:**
```bash
npm run community -- exports/students.csv
```

**First run:** A browser window opens → scan the QR code with WhatsApp on your phone.  
**Subsequent runs:** Logs in automatically — no scan needed.

---

## Message Template

```
🚨 URGENT: Club Leader Interview Today 🚨

Hey [Name],

This is a quick reminder that your interview for the Club Leader position is scheduled for today at [Time].

Please head come to HALL C, Opposite Sports Complex, North Campus. We are waiting, and we want to ensure you don't miss your slot!

📞 Action Required: Please call 8435919484 right now to confirm you are on your way and secure your availability.
```

`[Name]` and `[Time]` are filled automatically from the Google Sheet columns A and C.

---

## Console Output

```
📊 Fetching student data from Google Sheets...
✅ Loaded 30 student(s) from sheet.

✅ WhatsApp Logged In

[1/30]
📤 Sending Message → Ankit (919876543210)
✅ Message Sent → Ankit

[2/30]
📤 Sending Message → Priya (918765432109)
✅ Message Sent → Priya
...

═══════════════════════════════════════
📊 SUMMARY
   Total    : 30
   Sent     : 29
   Failed   : 1

❌ Failed Messages:
   • Rahul (91XXXXXXXXXX) — Not on WhatsApp
═══════════════════════════════════════
```

---

## Tips

- Keep `MSG_DELAY_MS` at **5000ms or higher** to avoid WhatsApp bans
- Numbers must include the country code (no `+`, no spaces, no dashes)
- Don't close the browser window while the script is running
- The `whatsapp_session/` folder stores your login — don't delete it unless you want to re-scan

---

## Troubleshooting

| Problem | Fix |
|---|---|
| QR code keeps appearing | Delete `whatsapp_session/` folder and re-scan |
| "Invalid number" popup | Check country code is included in the number |
| Sheet data not loading | Make sure the sheet is shared with the service account email |
| Puppeteer won't launch | Run `npm install` again; ensure Node.js ≥ 18 |
