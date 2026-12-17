# Experience Platform

A dashboard for tracking training batches, sessions, and hosts, sourced daily from a Google Sheet and ETL'd into Postgres, with a FastAPI backend and a Next.js frontend.

See [`docs/system-design.md`](docs/system-design.md) for the full architecture and [`docs/deployment.md`](docs/deployment.md) for setup and credentials you'll need to supply.

## Quick start (local dev)

```bash
# 1. Start Postgres + Redis
docker compose up -d

# 2. Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev

# 4. ETL (optional, runs against a local CSV fixture by default)
cd etl
pip install -r requirements.txt
python main.py --source local-csv
```

## Structure

- `frontend/` — Next.js + TypeScript + Tailwind + shadcn/ui
- `backend/` — FastAPI + SQLAlchemy + Alembic
- `etl/` — Python ETL: Sheet B → PostgreSQL + GitHub JSON + Redis
- `apps-script/` — Google Apps Script source (Sheet A → Sheet B)
- `data/` — GitHub JSON read layer written by the ETL
- `docs/` — system design, database design, API design, deployment guide
