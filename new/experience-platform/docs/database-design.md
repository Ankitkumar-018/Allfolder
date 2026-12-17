# Database Design

PostgreSQL, accessed via SQLAlchemy (`backend/app/models/`) with Alembic migrations (`backend/alembic/`). Local dev instance runs via `docker-compose.yml` at the repo root (db `experience_platform`, user/password `experience`/`experience`).

## Core principle: master data vs. user data

Every table below falls into one of two groups, and this split is load-bearing, not cosmetic:

- **Master data** (`batches`, `hosts`, `sessions`) is written exclusively by the ETL (`etl/database_writer.py`), sourced from the Google Sheet. A daily re-sync **overwrites** these rows' sheet-sourced fields when the sheet content changed (detected via `sessions.source_row_hash`).
- **User-generated data** (`remarks`, `corrections`, `audit_logs`) is written exclusively by the FastAPI backend in response to user actions in the UI. The ETL never reads, writes, or joins against these tables.

Because the two are physically separate tables rather than separate columns on one shared table, the daily sheet sync can never clobber a remark, correction, or audit trail a coordinator added by hand — it only ever touches rows in the master-data tables. See `etl/database_writer.py`'s `upsert_batches_and_sessions` for where this boundary is enforced in code.

## Tables

### `users`
| column | type | notes |
|---|---|---|
| id | serial PK | |
| email | varchar(255) unique not null | matched against the NextAuth JWT |
| name | varchar(255) not null | |
| created_at | timestamp | |

### `roles`
| column | type | notes |
|---|---|---|
| id | serial PK | |
| name | varchar(64) unique not null | one of: L1 Coordinator, L2 Coordinator, Learning Experience, Curriculum Admin, Superadmin |

### `user_roles`
| column | type | notes |
|---|---|---|
| id | serial PK | |
| user_id | FK → users.id | |
| role_id | FK → roles.id | |

### `batches` (master data)
| column | type | notes |
|---|---|---|
| id | serial PK | |
| name | varchar(255) unique not null | e.g. "BATCH-001" |
| start_date | date, nullable | |
| end_date | date, nullable | |
| created_at | timestamp | |

### `hosts` (master data)
| column | type | notes |
|---|---|---|
| id | serial PK | |
| name | varchar(255) not null | |
| email | varchar(255), nullable | |
| created_at | timestamp | |

### `sessions` (master data)
| column | type | notes |
|---|---|---|
| id | serial PK | |
| batch_id | FK → batches.id, indexed | |
| host_id | FK → hosts.id, indexed | |
| session_date | date not null, indexed | |
| session_number | integer not null | |
| duration_minutes | integer, nullable | |
| rating | float not null | 1.0–5.0 |
| curriculum_remarks | text, nullable | sheet-sourced, distinct from the `remarks` table |
| experience_remarks | text, nullable | sheet-sourced |
| additional_remarks | text, nullable | sheet-sourced |
| source_row_hash | varchar(64), nullable | content hash of the sheet row, used by the ETL for change detection |
| created_at / updated_at | timestamp | |

Unique per (`batch_id`, `host_id`, `session_date`, `session_number`) at the application level (enforced in `etl/database_writer.py`'s upsert lookup).

### `remarks` (user data)
| column | type | notes |
|---|---|---|
| id | serial PK | |
| session_id | FK → sessions.id | |
| user_id | FK → users.id | |
| body | text not null | |
| created_at | timestamp | |

### `corrections` (user data)
| column | type | notes |
|---|---|---|
| id | serial PK | |
| session_id | FK → sessions.id | |
| user_id | FK → users.id | |
| field_name | varchar(64) not null | which session field was corrected |
| old_value | text, nullable | |
| new_value | text not null | |
| reason | text, nullable | |
| created_at | timestamp | |

### `audit_logs` (user data)
Written alongside every remark/correction write per the write flow in `docs/api-design.md`. Records who did what, when, to which entity.

### `sync_runs` (user data table, written by the ETL — see note)
| column | type | notes |
|---|---|---|
| id | serial PK | |
| started_at | timestamp not null | |
| finished_at | timestamp, nullable | |
| status | varchar(32) | `running` \| `success` \| `failed` |
| rows_processed | integer, nullable | |
| source | varchar(32) | `google_sheets` \| `local_csv` |
| notes | text, nullable | |

`sync_runs` is the one exception to the master/user split: it's *about* ETL activity but isn't sheet content, so overwriting is never a concern — each run just appends a new row. Read by `GET /api/system-health` (frontend) to show last-sync status.

## Relationships

```
Batch 1---* Session *---1 Host
Session 1---* Remark
Session 1---* Correction
User 1---* Remark
User 1---* Correction
User *---* Role (via user_roles)
```
