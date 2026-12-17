# MasaiMeter — QR-Based Interactive Quiz Platform

A production-ready, real-time interactive quiz platform built with the MERN stack. Inspired by Mentimeter but optimized for QR-based question access inside organizations.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running the App](#running-the-app)
- [Seeding Accounts](#seeding-accounts)
- [How It Works](#how-it-works)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Deployment](#deployment)

---

## Features

- **Admin Panel** — Create and manage lecture quizzes and questions with a full dashboard UI
- **QR Code per Question** — Each question gets a unique scannable QR code
- **Student Flow** — Students scan QR → enter name → answer → see result (no login required)
- **MCQ + Text Questions** — Multiple choice with correct answer tracking, or open-ended text responses
- **Word Cloud** — Text question responses are visualized as a live word cloud (like Mentimeter)
- **One-Submit Enforcement** — Duplicate submissions blocked at the database level
- **Real-Time Leaderboard** — Live rankings via Socket.io (correct answers first, then fastest time)
- **Live Admin Dashboard** — Watch responses come in as students submit
- **Analytics** — Per-question accuracy rate, response count, option distribution charts
- **CSV Bulk Upload** — Upload a CSV to create a lecture quiz with all questions in one go
- **Global Search** — Press `Cmd+K` (or `Ctrl+K`) to search quizzes instantly from anywhere in the admin panel
- **CSV Export** — Download all responses for a quiz as a CSV file
- **Timer per Question** — Configurable countdown with auto-submit on expiry
- **Open/Close Questions** — Admin can open or close a question at any time; students get notified instantly
- **JWT Auth** — Admin routes protected; student routes are fully public
- **Super Admin** — Separate elevated role to view all admins and their platform activity
- **Rate Limiting** — Submission endpoint rate-limited to prevent abuse

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Real-Time | Socket.io |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| QR Code | `qrcode` npm package |
| Charts | Recharts |
| Icons | Lucide React |

---

## Project Structure

```
mentimeter/
├── package.json                  ← Root runner (concurrently)
│
├── server/                       ← Express + Socket.io backend
│   ├── server.js                 ← Entry point
│   ├── .env                      ← Environment variables (never commit)
│   ├── seed-super-admin.js       ← Creates the super admin account
│   ├── config/
│   │   ├── db.js                 ← MongoDB connection
│   │   └── socket.js             ← Socket.io init + room logic
│   ├── models/
│   │   ├── Admin.js              ← Admin schema (role: admin | superadmin)
│   │   ├── Quiz.js               ← Quiz schema
│   │   ├── Question.js           ← Question + QR + options schema
│   │   └── Response.js           ← Student response schema
│   ├── controllers/
│   │   ├── authController.js     ← Admin login, register, getMe
│   │   ├── quizController.js     ← Quiz CRUD + search + bulk create
│   │   ├── questionController.js ← Question CRUD + QR generation
│   │   ├── responseController.js ← Submit answer + leaderboard + CSV
│   │   └── superController.js    ← Super admin dashboard + admin list
│   ├── middleware/
│   │   ├── auth.js               ← JWT verification middleware
│   │   ├── superAuth.js          ← Super admin JWT verification
│   │   └── rateLimiter.js        ← express-rate-limit configs
│   ├── routes/
│   │   ├── auth.js
│   │   ├── quiz.js
│   │   ├── question.js
│   │   ├── response.js
│   │   └── super.js              ← Super admin routes
│   └── utils/
│       ├── leaderboard.js        ← Ranking logic (correct → fastest)
│       └── seed.js               ← Seeds the first admin account
│
└── client/                       ← React + Vite frontend
    ├── index.html
    ├── vite.config.js            ← Dev proxy to backend
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx               ← Routes definition
        ├── services/
        │   ├── api.js            ← Axios instance (admin)
        │   └── superApi.js       ← Axios instance (super admin)
        ├── context/
        │   ├── AuthContext.jsx       ← Admin auth state
        │   ├── SuperAuthContext.jsx  ← Super admin auth state
        │   └── SocketContext.jsx     ← Shared Socket.io connection
        ├── components/
        │   ├── admin/
        │   │   ├── AdminSidebar.jsx
        │   │   ├── QuizCard.jsx
        │   │   ├── QuestionForm.jsx
        │   │   ├── LiveDashboard.jsx
        │   │   ├── BulkUpload.jsx
        │   │   └── GlobalSearch.jsx
        │   ├── shared/
        │   │   ├── Loader.jsx
        │   │   ├── ProtectedRoute.jsx
        │   │   ├── QRDisplay.jsx
        │   │   └── WordCloud.jsx
        │   └── student/
        │       └── AnswerCard.jsx
        └── pages/
            ├── auth/
            │   └── Login.jsx
            ├── admin/
            │   ├── AdminLayout.jsx
            │   ├── Dashboard.jsx
            │   ├── QuizManager.jsx
            │   ├── QuizEditor.jsx
            │   ├── Analytics.jsx
            │   └── QuestionAnalytics.jsx
            ├── student/
            │   ├── QuestionPage.jsx
            │   └── LeaderboardPage.jsx
            └── super/
                ├── SuperLogin.jsx
                ├── SuperLayout.jsx
                ├── SuperDashboard.jsx
                ├── AllAdmins.jsx
                ├── AdminDetail.jsx
                └── ProtectedSuperRoute.jsx
```

---

## Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org)
- **npm** v9 or higher (comes with Node.js)
- **MongoDB** — local or [MongoDB Atlas](https://www.mongodb.com/atlas)

```bash
node -v
npm -v
```

---

## Installation

### 1 — Clone the repository

```bash
git clone <your-repo-url>
cd mentimeter
```

### 2 — Install all dependencies

```bash
npm run install:all
```

---

## Environment Setup

### 3 — Create `server/.env`

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mentimeter
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development

# Regular admin seed credentials
ADMIN_EMAIL=admin@org.com
ADMIN_PASSWORD=Admin@123

# Super admin setup secret
SUPER_ADMIN_SECRET=supersecret123
```

> Never commit `.env` — it is already in `.gitignore`.

---

## Running the App

### 4 — Seed accounts (first time only)

**Regular admin:**
```bash
npm run seed
```

**Super admin:**
```bash
cd server && node seed-super-admin.js
```

Expected output:
```
✓ Super admin created
  Email   : super@masai.com
  Password: super123
  Login at: http://localhost:5173/super/login
```

Running the seed again is safe — it skips if the account already exists.

### 5 — Start both servers

```bash
npm run dev
```

| Server | URL |
|---|---|
| Backend API | http://localhost:5000 |
| Frontend | http://localhost:5173 |

---

## Seeding Accounts

| Account | Seed Command | Login URL | Default Credentials |
|---|---|---|---|
| Admin | `npm run seed` | `/admin/login` | `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` |
| Super Admin | `cd server && node seed-super-admin.js` | `/super/login` | `super@masai.com` / `super123` |

---

## How It Works

### Admin Flow

1. Log in at `/admin/login`
2. Go to **Lecture Quizzes** → Create a quiz manually or upload a CSV
3. Open the quiz → Add questions (MCQ or open-ended text)
4. Each question automatically generates a **QR code** and a direct URL
5. Press **Cmd+K** anywhere to search quizzes instantly
6. Click the chart icon to open the **Live Dashboard** — watch responses arrive in real-time
7. Toggle to **open or close** a question at any time
8. Go to **Analytics** to see accuracy rates, response counts, and option distributions
9. Click **Export CSV** to download all responses

### Student Flow

1. Student scans the QR code (or opens the URL on their phone)
2. They land on `/q/:questionId`
3. They enter their name and click **Start Answering**
4. For MCQ — select an option and submit. For text — type a response and submit.
5. After submission they can view the live leaderboard

### Leaderboard Ranking Logic

- **MCQ questions:** correct answers rank above incorrect; ties broken by fastest time
- **Text questions:** no correct/wrong — shows all participants in a simple "Responses" list

### Word Cloud

Text question responses are aggregated and displayed as a word cloud in the Live Dashboard and Analytics. More frequent answers appear larger.

### CSV Bulk Upload

Upload a CSV file to create a full lecture quiz in one go. Format:

```
question,option1,option2,option3,option4,correct
What is 2+2?,1,2,3,4,4
Capital of India?,Mumbai,Delhi,Chennai,Kolkata,2
```

- `correct` is the 1-based index of the correct option
- If a quiz with the same title already exists, a warning is shown with a link to the existing quiz

### Super Admin

The super admin can:
- View platform-wide stats (total admins, quizzes, questions, responses)
- Browse all admin accounts with their quiz/question/response counts
- Drill into any admin to see their quizzes and activity

Super admin login is at `/super/login` — separate from the regular admin login.

---

## API Endpoints

### Auth (Admin)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/auth/login` | `{ email, password }` | Admin login → returns JWT |
| POST | `/api/auth/register` | `{ name, email, password }` | Register new admin |
| GET | `/api/auth/me` | — | Get current admin (JWT required) |

### Quizzes (JWT required)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/quizzes` | List all quizzes for logged-in admin |
| GET | `/api/quizzes/search?q=` | Search quizzes by title |
| POST | `/api/quizzes` | Create a new quiz |
| POST | `/api/quizzes/bulk-create` | Create quiz + questions from CSV data |
| GET | `/api/quizzes/:id` | Get quiz with all questions |
| PUT | `/api/quizzes/:id` | Update quiz settings |
| DELETE | `/api/quizzes/:id` | Delete quiz + questions + responses |
| GET | `/api/quizzes/:id/analytics` | Per-question analytics |
| GET | `/api/quizzes/:id/export` | Download responses as CSV |

### Questions

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/questions/:id/public` | None | Student-facing question |
| POST | `/api/questions/quiz/:quizId` | JWT | Create question + auto-generate QR |
| PUT | `/api/questions/:id` | JWT | Update question |
| DELETE | `/api/questions/:id` | JWT | Delete question |
| PATCH | `/api/questions/:id/toggle` | JWT | Open or close question |

### Responses (Public)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/responses/:questionId` | Submit an answer |
| GET | `/api/responses/:questionId/leaderboard` | Get ranked leaderboard |

### Super Admin

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/super/login` | None | Super admin login |
| GET | `/api/super/dashboard` | Super JWT | Platform-wide stats |
| GET | `/api/super/admins` | Super JWT | List all admins with stats |
| GET | `/api/super/admins/:id` | Super JWT | One admin's detail + quizzes |

---

## Database Schema

### Admin
```js
{
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  role: 'admin' | 'superadmin'   // default: 'admin'
}
```

### Quiz
```js
{
  title: String,
  description: String,
  createdBy: ObjectId → Admin,
  isActive: Boolean,
  showCorrectAnswer: Boolean,
  timerEnabled: Boolean,
  defaultTimerSeconds: Number,
  questions: [ObjectId → Question]
}
```

### Question
```js
{
  quiz: ObjectId → Quiz,
  text: String,
  type: 'mcq' | 'text',
  options: [{ text, isCorrect, color }],   // empty array for text type
  timerSeconds: Number,
  isOpen: Boolean,
  qrCode: String (base64 data URL),
  accessUrl: String,
  order: Number
}
```

### Response
```js
{
  question: ObjectId → Question,
  quiz: ObjectId → Quiz,
  studentName: String,
  sessionId: String,              // unique per browser session
  selectedOptionIndex: Number,    // MCQ only
  textAnswer: String,             // text type only
  isCorrect: Boolean,
  timeTakenMs: Number,
  submittedAt: Date,
  ipAddress: String
}
// Unique index: { question, sessionId }
```

---

## Deployment

### Backend → Render

1. Push code to GitHub
2. New Web Service → connect repo
3. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Add all env vars from `server/.env` (use production values)

### Frontend → Vercel

1. New Project → connect repo
2. Settings:
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add env var: `VITE_API_URL` → your Render backend URL

### MongoDB → Atlas

1. Create free M0 cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Add a database user with read/write access
3. Network Access → allow `0.0.0.0/0`
4. Copy connection string → use as `MONGODB_URI`

---

## Scripts Reference

| Command | What it does |
|---|---|
| `npm run dev` | Start backend + frontend together |
| `npm run server` | Start backend only (with nodemon) |
| `npm run client` | Start frontend only (Vite) |
| `npm run install:all` | Install all dependencies |
| `npm run seed` | Create the initial admin account |
| `cd server && node seed-super-admin.js` | Create the super admin account |

---

## Common Issues

**MongoDB connection refused**
```bash
brew services start mongodb-community   # macOS
sudo systemctl start mongod             # Linux
```

**Port already in use**
```bash
lsof -ti:5000 | xargs kill
```

**QR code not generating**
Make sure `CLIENT_URL` in `.env` matches the frontend URL (e.g. `http://localhost:5173`).

**Super admin login fails**
Run `cd server && node seed-super-admin.js` first to create the account.
