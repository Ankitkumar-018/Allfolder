# Attendance Management System

QR-based attendance system for 5 Masai School course tracks. Admin schedules classes and generates QR codes; students scan to mark attendance. All data syncs to Google Sheets.

---

## Quick Start

```bash
# 1. Copy env file and fill it in
cp .env.example .env

# 2. Start everything (client + server)
npm run dev
```

- Admin panel → http://localhost:5173/admin  
- Student attendance page → http://localhost:5173/attend?session=SESSION_ID

---

## Environment Variables (`.env`)

```
ADMIN_PASSWORD=choose_a_strong_password
GOOGLE_SHEET_ID=1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
PORT=3000
CLIENT_URL=http://localhost:5173
```

> **GOOGLE_SERVICE_ACCOUNT_JSON** must be the entire service account JSON on a single line (no newlines between fields). The `private_key` value should have literal `\n` characters, not real line breaks.

---

## Google Service Account Setup

### Step 1 — Create a Google Cloud project

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (or select an existing one)
3. Enable the **Google Sheets API**:
   - Navigate to **APIs & Services → Library**
   - Search "Google Sheets API" → Enable

### Step 2 — Create a Service Account

1. Go to **APIs & Services → Credentials**
2. Click **Create Credentials → Service Account**
3. Give it a name (e.g. `attendance-bot`) → Create and Continue → Done
4. Click on the new service account in the list
5. Go to the **Keys** tab → **Add Key → Create new key → JSON**
6. Download the `.json` file

### Step 3 — Paste the JSON into `.env`

Open the downloaded JSON file and paste the entire contents as a single line into `GOOGLE_SERVICE_ACCOUNT_JSON`:

```bash
# macOS — copy file contents to clipboard
cat your-service-account-key.json | tr -d '\n' | pbcopy
```

Then paste into `.env`:
```
GOOGLE_SERVICE_ACCOUNT_JSON=<paste here>
```

### Step 4 — Share the Google Sheet with the service account

1. Open your Google Sheet
2. Click **Share**
3. Add the service account email (looks like `attendance-bot@your-project.iam.gserviceaccount.com`) with **Editor** permission
4. Copy the Sheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/THIS_IS_THE_SHEET_ID/edit
   ```
5. Paste it into `GOOGLE_SHEET_ID` in `.env`

---

## Google Sheet Structure

### Sheet 1 — `Students` (you create this manually)

| Name | Email | Phone | Roll Number | Course |
|------|-------|-------|-------------|--------|
| Ankit Kumar | ankit@example.com | 9876543210 | MS-001 | Agentic AI |

- **Course** must be one of: `Entrepreneurship`, `Data Science`, `AIML`, `Agentic AI`, `Software Dev with AI`
- Row 1 must be the header row exactly as shown above
- Phone should be stored as plain text (no country code prefix required for matching)

### Attendance sheets (auto-created)

Each time admin creates a session, a new sheet tab is created named after the **Lecture Name**. Columns:

| Timestamp | Name | Email/Phone | Roll Number | Course |
|-----------|------|-------------|-------------|--------|

---

## Folder Structure

```
/
├── server/
│   ├── index.js              # Express entry point
│   ├── sessions.json         # Session storage (auto-managed)
│   ├── routes/
│   │   ├── sessions.js       # CRUD + QR generation
│   │   └── attend.js         # Attendance submission
│   └── services/
│       └── sheets.js         # Google Sheets API logic
├── client/
│   ├── src/
│   │   ├── App.jsx           # Router
│   │   ├── main.jsx
│   │   ├── index.css
│   │   └── pages/
│   │       ├── Admin.jsx     # Admin panel
│   │       └── Attend.jsx    # Student attendance page
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── package.json              # Root — runs both with concurrently
└── .env
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/sessions` | Admin | List all sessions |
| POST | `/api/sessions` | Admin | Create session + QR |
| GET | `/api/sessions/:id` | Public | Get session + status |
| DELETE | `/api/sessions/:id` | Admin | Delete session |
| POST | `/api/attend/:id` | Public | Submit attendance |

Admin endpoints require header: `x-admin-password: <ADMIN_PASSWORD>`

---

## How it works

1. **Admin** logs into `/admin` with the password from `.env`
2. Admin fills the "Schedule a Class" form — a UUID session is created in `sessions.json` and a QR code is generated pointing to `/attend?session=UUID`
3. Admin displays / prints the QR code for students to scan
4. **Student** scans the QR code on their phone — the `/attend` page opens
5. If the session is within its time window, the student enters their email or phone
6. The server looks them up in the Google Sheets `Students` tab
7. If found and not already marked, attendance is written to the lecture's sheet tab

---

## Courses

The system supports exactly these 5 courses (case-sensitive in Sheets):

- Entrepreneurship  
- Data Science  
- AIML  
- Agentic AI  
- Software Dev with AI
