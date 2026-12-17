# Experience Platform — Complete System Design & Development Plan

### Prototype Reference

**UI/UX Prototype:**
[Claude Prototype – Experience Platform](https://claude.ai/artifact/1jhQzRKgUQWChfqNt4K568?utm_source=chatgpt.com)

The prototype will be treated as the **UI/UX reference** for the actual Next.js implementation. The prototype is not the production application; it will be converted into reusable React components and connected to the backend APIs.

---

# 1. Overall Architecture

```text
                         ┌──────────────────────────┐
                         │   ORGANIZATION SHEET A   │
                         │                          │
                         │      Master Data         │
                         └────────────┬─────────────┘
                                      │
                                      │ Read
                                      ▼
                         ┌──────────────────────────┐
                         │        SHEET B            │
                         │                          │
                         │   Working / Staging      │
                         │                          │
                         │   Google Apps Script     │
                         └────────────┬─────────────┘
                                      │
                                      │ Daily Sync
                                      ▼
                         ┌──────────────────────────┐
                         │      GITHUB ACTIONS      │
                         │                          │
                         │       Python ETL         │
                         └────────────┬─────────────┘
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │       DATA PROCESSING    │
                         │                          │
                         │ Pandas + Pydantic        │
                         │ Validation               │
                         │ Deduplication             │
                         │ Change Detection          │
                         │ Batch Partitioning        │
                         │ Aggregation               │
                         └────────────┬─────────────┘
                                      │
                     ┌────────────────┼────────────────┐
                     │                │                │
                     ▼                ▼                ▼
               ┌──────────┐    ┌────────────┐   ┌──────────┐
               │  GitHub  │    │ PostgreSQL │   │  Redis   │
               │          │    │            │   │          │
               │ JSON     │    │ Master +   │   │ Cache    │
               │ Read     │    │ Writes     │   │          │
               │ Layer    │    │ History    │   │          │
               └────┬─────┘    └─────┬──────┘   └────┬─────┘
                    │                │                │
                    └────────────────┼────────────────┘
                                     ▼
                            ┌──────────────────┐
                            │     FASTAPI      │
                            │                  │
                            │ API Layer        │
                            │ Authentication   │
                            │ RBAC             │
                            │ Business Logic   │
                            └────────┬─────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │      NEXT.JS     │
                            │                  │
                            │ React + TypeScript│
                            │                  │
                            │ Dashboard        │
                            │ Batches          │
                            │ Sessions         │
                            │ Hosts            │
                            │ Remarks          │
                            │ Corrections      │
                            │ History          │
                            └────────┬─────────┘
                                     │
                                     ▼
                                  USERS
```

---

# 2. Prototype → Production

The Claude prototype is the **starting UI reference**:

[Open the Experience Platform Prototype](https://claude.ai/artifact/1jhQzRKgUQWChfqNt4K568?utm_source=chatgpt.com)

The conversion process is:

```text
Claude Prototype
       ↓
Identify Screens
       ↓
Identify Components
       ↓
Create Design System
       ↓
Next.js + React
       ↓
Connect FastAPI
       ↓
Connect PostgreSQL / Redis
       ↓
Production Platform
```

We should **not directly convert the prototype into one large page**.

Instead, break it into reusable components.

---

# 3. Application Screens

Based on the current prototype and requirements, structure the application as:

```text
/login

/dashboard

/batches
/batches/[batchId]
/batches/[batchId]/sessions

/hosts
/hosts/[hostId]

/corrections
/history

/settings
/system-health
```

---

# 4. Dashboard

The main dashboard should contain:

### Summary cards

```text
Total Batches
Total Sessions
Average Rating
Sessions This Month
```

### Rating overview

```text
Green
Amber
Red
```

### Trends

```text
Rating Trend
Session Trend
Batch Performance
```

### Recent activity

```text
Recent Sessions
Recent Remarks
Recent Corrections
```

---

# 5. Batch Page

```text
/batches
```

Table:

| Batch   | Sessions | Average | Highest | Lowest | Last 3 | Status |
| ------- | -------: | ------: | ------: | -----: | -----: | ------ |
| Batch A |       32 |     4.2 |       5 |      2 |    4.5 | Green  |

Filters:

```text
Batch
Date
Rating
Host
Status
```

---

# 6. Batch Details

```text
/batches/[batchId]
```

Top-level information:

```text
Batch Name
Total Sessions
Average Rating
Highest Rating
Lowest Rating
Last 3 Average
RAG Distribution
```

Then:

```text
Rating Trend
```

and:

```text
Session Log
```

---

# 7. Session Log

Columns:

```text
Date
Session
Host
Duration
Rating
Curriculum Remarks
Experience Remarks
Additional Remarks
Actions
```

Actions:

```text
View
Add Remark
Correction
History
```

---

# 8. Host Management

```text
/hosts
```

Display:

```text
Host
Batches
Sessions
Average
Highest
Lowest
Last 3
RAG
```

Clicking a host opens:

```text
/hosts/[hostId]
```

with their session-level performance.

---

# 9. Database Architecture

Use PostgreSQL.

Main tables:

```text
users
roles
user_roles

batches
hosts
sessions

remarks
corrections
audit_logs

sync_runs
```

Relationship:

```text
Batch
 │
 └── Sessions
       │
       ├── Host
       ├── Remarks
       └── Corrections
```

---

# 10. Important Database Principle

Keep **source data** and **user-generated changes** logically separate.

For example:

```text
Master Session Data
        │
        ├── Rating
        ├── Host
        ├── Date
        └── Session
       
User Data
        │
        ├── Remarks
        ├── Corrections
        ├── History
        └── Audit
```

This prevents the daily Google Sheet sync from accidentally destroying user-generated information.

---

# 11. Google Sheet Integration

Current process:

```text
Organization Sheet A
        ↓
Google Apps Script
        ↓
Working Sheet B
```

The Apps Script lives in **Sheet B**.

Sheet B contains:

```text
Master_Data
Sync_Log
```

The script reads Sheet A and synchronizes the latest data into `Master_Data`.

---

# 12. Daily Automation

The complete daily process:

```text
10:30–11:00 AM
       ↓
Apps Script
       ↓
Read Sheet A
       ↓
Update Sheet B
       ↓
Write Sync_Log
       ↓
GitHub Actions
       ↓
Python ETL
       ↓
Validate
       ↓
Detect Changes
       ↓
Process Batches
       ↓
Update PostgreSQL
       ↓
Update GitHub JSON
       ↓
Invalidate/Refresh Redis
       ↓
Platform reflects latest data
```

The ETL should verify the latest `Sync_Log` before processing, rather than assuming Sheet B has already finished syncing.

---

# 13. ETL Architecture

```text
etl/
│
├── main.py
├── google_sheet.py
├── validator.py
├── transformer.py
├── batch_processor.py
├── github_writer.py
├── database_writer.py
└── config.py
```

Processing:

```text
Sheet B
   ↓
Read
   ↓
Validate
   ↓
Clean
   ↓
Deduplicate
   ↓
Detect Changes
   ↓
Group by Batch
   ↓
Calculate Metrics
   ↓
PostgreSQL
   ↓
GitHub JSON
   ↓
Redis
```

---

# 14. GitHub Data Structure

```text
data/
│
├── manifest.json
│
└── batches/
    │
    ├── BATCH-001/
    │   ├── summary.json
    │   ├── sessions.json
    │   └── hosts.json
    │
    ├── BATCH-002/
    │   ├── summary.json
    │   ├── sessions.json
    │   └── hosts.json
    │
    └── ...
```

This gives you batch-level access instead of repeatedly processing the entire dataset.

---

# 15. API Architecture

FastAPI endpoints:

```text
GET  /api/dashboard

GET  /api/batches
GET  /api/batches/{id}

GET  /api/batches/{id}/sessions

GET  /api/hosts
GET  /api/hosts/{id}

GET  /api/sessions/{id}

POST /api/sessions/{id}/remarks
GET  /api/sessions/{id}/remarks

POST /api/sessions/{id}/corrections
GET  /api/sessions/{id}/corrections

GET  /api/history
```

---

# 16. Write Flow

For remarks:

```text
User
 ↓
Next.js
 ↓
FastAPI
 ↓
PostgreSQL
 ↓
Audit Log
 ↓
Redis Invalidation
 ↓
Updated UI
```

For corrections:

```text
User
 ↓
Correction Modal
 ↓
FastAPI
 ↓
Store old + new values
 ↓
PostgreSQL
 ↓
Audit Log
 ↓
Redis Invalidation
```

---

# 17. Redis

Cache frequently accessed information:

```text
dashboard:summary

batch:{id}:summary
batch:{id}:sessions
batch:{id}:hosts

host:{id}:summary
```

Read:

```text
Next.js
   ↓
FastAPI
   ↓
Redis
   ↓
Response
```

Cache miss:

```text
Redis
  ↓
PostgreSQL
  ↓
Redis
  ↓
Response
```

---

# 18. Authentication & Roles

Use organizational Google authentication where available.

Roles can be implemented as:

```text
L1 Coordinator
L2 Coordinator
Learning Experience
Curriculum Admin
Superadmin
```

Use RBAC to control:

```text
View
Create
Edit
Correct
Delete
Manage Users
View Audit Logs
```

---

# 19. Frontend Technology

```text
Next.js
React
TypeScript

Tailwind CSS
shadcn/ui

TanStack Table
Recharts

React Hook Form
Zod
```

Create reusable components:

```text
Sidebar
Header
MetricCard
DataTable
FilterBar
RatingBadge
RAGBadge
TrendChart
RemarkModal
CorrectionModal
HistoryDrawer
ConfirmationDialog
Toast
```

---

# 20. Backend Technology

```text
Python
FastAPI

SQLAlchemy
Alembic
Pydantic

PostgreSQL
Redis
```

---

# 21. Project Structure

```text
experience-platform/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── lib/
│   │
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── auth/
│   │   └── database/
│   │
│   └── requirements.txt
│
├── etl/
│   ├── main.py
│   ├── google_sheet.py
│   ├── validator.py
│   ├── transformer.py
│   └── batch_processor.py
│
├── data/
│
├── docs/
│   ├── system-design.md
│   ├── database-design.md
│   ├── api-design.md
│   └── deployment.md
│
└── .github/
    └── workflows/
        ├── ci.yml
        └── etl.yml
```

---

# 22. Development Sequence

I recommend following this exact order:

### Phase 1 — Prototype

**Prototype:** [Claude Experience Platform Prototype](https://claude.ai/artifact/1jhQzRKgUQWChfqNt4K568?utm_source=chatgpt.com)

Finalize:

* Screens
* Navigation
* Colors
* Typography
* Cards
* Tables
* Filters
* Modals
* Responsive behavior

---

### Phase 2 — Frontend

Build the prototype in:

```text
Next.js
React
TypeScript
Tailwind
shadcn/ui
```

Initially use **mock JSON data**.

Goal:

> Make the production frontend look and behave like the prototype before connecting the backend.

---

### Phase 3 — Database

Build PostgreSQL schema.

Create:

```text
batches
hosts
sessions
remarks
corrections
audit_logs
users
roles
sync_runs
```

Add Alembic migrations.

---

### Phase 4 — Backend

Build FastAPI.

Start with:

```text
Batches
Sessions
Hosts
```

Then:

```text
Remarks
Corrections
History
```

Then:

```text
Authentication
RBAC
```

---

### Phase 5 — Connect Frontend + Backend

Replace mock data:

```text
Mock JSON
    ↓
FastAPI
    ↓
PostgreSQL
```

At this point the prototype becomes a functional application.

---

### Phase 6 — Google Sheets

Complete:

```text
Sheet A
   ↓
Apps Script
   ↓
Sheet B
```

Add:

```text
Sync_Log
```

and validation.

---

### Phase 7 — ETL

Build:

```text
Sheet B
   ↓
Python
   ↓
Validation
   ↓
Batch Processing
   ↓
PostgreSQL
   ↓
GitHub
   ↓
Redis
```

---

### Phase 8 — Automation

Set up:

```text
Apps Script
     ↓
Sheet B

GitHub Actions
     ↓
ETL
```

Add `sync_runs` so every execution is traceable.

---

### Phase 9 — Testing

```text
Frontend → Playwright
Backend  → Pytest
ETL      → Unit Tests
Database → Migration Tests
```

Test failure scenarios as well:

```text
Sheet unavailable
Invalid data
Duplicate record
Database unavailable
GitHub unavailable
Redis unavailable
ETL failure
```

---

### Phase 10 — Deployment

```text
GitHub
   │
   ├── Frontend → Vercel
   │
   └── Backend → Railway/Render
                    │
                    ├── PostgreSQL
                    └── Redis
```

Then configure:

```text
Environment Variables
Authentication
CORS
Database
Redis
GitHub Secrets
Google credentials
```

---

# 23. Final Production Flow

Once everything is completed:

```text
                  ┌──────────────────┐
                  │  ORGANIZATION    │
                  │    SHEET A       │
                  └────────┬─────────┘
                           ↓
                    Google Apps Script
                           ↓
                  ┌──────────────────┐
                  │     SHEET B      │
                  │  Working Copy    │
                  └────────┬─────────┘
                           ↓
                    GitHub Actions
                           ↓
                     Python ETL
                           ↓
             ┌─────────────┼─────────────┐
             ↓             ↓             ↓
          GitHub       PostgreSQL      Redis
          JSON             ↑             ↑
             │             │             │
             └─────────────┼─────────────┘
                           ↓
                        FastAPI
                           ↓
                        Next.js
                           ↓
                         USER
```

And user modifications follow a separate real-time path:

```text
USER
 ↓
Next.js
 ↓
FastAPI
 ↓
PostgreSQL
 ├── Remarks
 ├── Corrections
 ├── History
 └── Audit Logs
 ↓
Redis Invalidation
 ↓
Next.js
```

### Final technology stack

| Layer               | Technology                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **Prototype**       | [Claude Artifact](https://claude.ai/artifact/1jhQzRKgUQWChfqNt4K568?utm_source=chatgpt.com) |
| Frontend            | Next.js + React + TypeScript                                                                |
| UI                  | Tailwind CSS + shadcn/ui                                                                    |
| Tables              | TanStack Table                                                                              |
| Charts              | Recharts                                                                                    |
| Forms               | React Hook Form + Zod                                                                       |
| Backend             | FastAPI + Python                                                                             |
| ORM                 | SQLAlchemy                                                                                  |
| Validation          | Pydantic                                                                                     |
| Database            | PostgreSQL                                                                                   |
| Cache               | Redis / Valkey                                                                               |
| Master Data         | Google Sheets                                                                                |
| Replication         | Google Apps Script                                                                           |
| ETL                 | Python + Pandas                                                                              |
| Read/Version Layer  | GitHub + JSON                                                                                |
| Automation          | GitHub Actions                                                                               |
| Auth                | Google OAuth / Organization SSO                                                              |
| Authorization       | RBAC                                                                                          |
| Testing             | Pytest + Playwright                                                                          |
| Frontend Deployment | Vercel                                                                                        |
| Backend Deployment  | Railway / Render                                                                              |
| Source Control      | GitHub                                                                                        |
| Containers          | Docker                                                                                        |

**In short:**

> **Prototype → Next.js UI → FastAPI → PostgreSQL/Redis → Google Sheet ETL → GitHub Actions → automated production system.**

The key is to build the **UI first with mock data**, then the **database/API**, and only after that connect the **Google Sheet + ETL automation**. This gives you a working prototype very early while keeping the production architecture clean.
