# API Design

FastAPI, mounted under `/api`. See `backend/app/api/`, `backend/app/auth/rbac.py`, `backend/app/services/cache.py`.

## Auth & roles

Every request is expected to carry a NextAuth-issued JWT (HS256, shared secret `NEXTAUTH_SECRET`) in the `Authorization: Bearer` header; `app/auth/jwt.py` verifies it and `app/auth/dependencies.get_current_user` extracts `{email, role}`.

Roles form a strict hierarchy (`app/auth/rbac.ROLE_ORDER`, low → high): **L1 Coordinator → L2 Coordinator → Learning Experience → Curriculum Admin → Superadmin**. `require_role(minimum)` gates an endpoint to that role or higher. Currently:
- `require_contributor` = `require_role("L1 Coordinator")` — effectively "any authenticated user" — gates remark/correction writes.
- `require_admin` = `require_role("Superadmin")` — reserved for user/role management (not yet exposed as an endpoint).

Read endpoints (dashboard/batches/hosts/sessions/history) are open to any authenticated request in the current implementation; tighten with `require_role` on individual routers if a role should be view-restricted later.

## Endpoints

| Method | Path | Auth | Cache |
|---|---|---|---|
| GET | `/api/dashboard` | any authenticated user | reads `dashboard:summary` |
| GET | `/api/batches` | any authenticated user | — (list, not individually cached) |
| GET | `/api/batches/{batch_id}` | any authenticated user | reads `batch:{id}:summary` |
| GET | `/api/batches/{batch_id}/sessions` | any authenticated user | reads `batch:{id}:sessions` |
| GET | `/api/hosts` | any authenticated user | — |
| GET | `/api/hosts/{host_id}` | any authenticated user | reads `host:{id}:summary` |
| GET | `/api/sessions/{session_id}` | any authenticated user | — |
| GET | `/api/sessions/{session_id}/remarks` | any authenticated user | — |
| POST | `/api/sessions/{session_id}/remarks` | `require_contributor` (≥ L1 Coordinator) | writes an `audit_logs` row; invalidates `batch:{id}:sessions`, `batch:{id}:summary`, `dashboard:summary` |
| GET | `/api/sessions/{session_id}/corrections` | any authenticated user | — |
| POST | `/api/sessions/{session_id}/corrections` | `require_contributor` (≥ L1 Coordinator) | stores old+new value, writes an `audit_logs` row; invalidates `batch:{id}:sessions`, `batch:{id}:summary`, `host:{id}:summary`, `dashboard:summary` |
| GET | `/api/history` | any authenticated user | reads audit log, paginated via `?limit=` |
| GET | `/api/system-health` | any authenticated user | reads latest `sync_runs` row (not in the original doc's endpoint list, added to back the frontend's `/system-health` page) |
| GET | `/` | none | liveness check, not under `/api` |

## Caching (Redis, `app/services/cache.py`)

Cache-aside with a 300s TTL, keys per `docs/system-design.md` section 17: `dashboard:summary`, `batch:{id}:summary`, `batch:{id}:sessions`, `batch:{id}:hosts`, `host:{id}:summary`. `cache_get_or_set` degrades gracefully to a DB read if Redis is unreachable, rather than failing the request. Writes (remark/correction POST) call `cache_invalidate`/`cache_invalidate_prefix` on the affected keys within the same request, per the write flow in `docs/system-design.md` section 16.

## RAG thresholds

Average rating on a 1–5 scale: **≥ 4.5 → green, ≥ 4.2 → amber, else → red**. Defined once in `backend/app/services/rating.py` and mirrored in `etl/batch_processor.py` and the frontend's `RatingBadge` component — all three copies must stay in sync if the thresholds ever change.
