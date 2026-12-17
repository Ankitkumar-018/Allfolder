# SQL Academy

An interactive SQL course that runs entirely in the browser: lessons, a real SQLite editor, graded practice problems, quizzes and local progress tracking.
No server, accounts, paid APIs or AI keys.

| Course | Where |
| --- | --- |
| Learn SQL: Beginner to Advanced (17 chapters) | `/` |
| SQL Playground | `/explorer` |

```bash
npm install
npm run dev        # http://127.0.0.1:5180
npm test           # unit + component tests (vitest)
npm run typecheck
npm run build      # production build into dist/
npm run e2e        # browser smoke test (needs the dev server running)
```

## How a lesson works

Lessons are short, single-idea pages (like a guided tutorial), generated from the lesson content in
`src/curriculum/split.ts`: introduction → concepts → syntax → examples interleaved with **practice pages** → pitfalls →
try-it → quiz. Reading pages use the full width; pages with code open the editor beside the text, preloaded with that
page's code. A practice page loads its problem into the editor automatically, so a student reads, solves and clicks
**Next** without leaving the page. Every practice page shows a **sample input and expected output** (computed live from
the hidden reference solution; single-value answers are never revealed) and sits on a **ladder** from warm-up to challenge.

## What is inside

| Area | Where |
| --- | --- |
| Curriculum (17 SQL chapters, 74 lessons; ch12–17 are the advanced track) | `src/curriculum/content/ch*.ts`, typed in `src/curriculum/types.ts` |
| SQL engine (sql.js / SQLite 3.49 in WebAssembly) | `src/db/engine.ts`, worker in `src/db/sql.worker.ts`, async wrapper `src/db/async.ts` |
| Sample database (customers, products, orders, order_items, employees, departments) | `src/db/seed.ts` |
| Exercises (student-visible) | `src/exercises/index.ts` |
| Hidden solutions + grading rules (lazy-loaded chunk) | `src/grading/solutions.ts`, `src/grading/grade.ts` |
| Quizzes and scoring | `src/quizzes/` |
| Progress persistence (localStorage) | `src/progress/` |
| SQL reference | `src/reference/entries.ts` |
| UI | `src/components/`, `src/pages/` |

## How it works

* **Real execution.** Every query, lesson example, reference entry and grading run is executed by
  SQLite. Example outputs on lesson pages are computed live, never hard-coded.
* **Isolation.** Each lesson/exercise gets its own in-memory database (rebuilt from `seed.ts`).
  *Reset Database* recreates it, so destructive statements never touch anything shared.
* **Safeguards.** Queries run in a Web Worker with a 5 second limit (a *Stop* button also works);
  a runaway query is terminated and the database is rebuilt. `ATTACH`, `load_extension`,
  `VACUUM INTO` and a few pragmas are blocked, SQL length and result rows are capped.
* **Grading.** The student's SQL and the reference solution run on identical fresh databases and the
  *results* (or, for DML/DDL exercises, the resulting database state and constraint behaviour) are
  compared. SQL text is never compared, so equivalent queries pass, and a query that merely runs does not.
* **Progress.** Completed pages, exercise attempts/solves, quiz attempts, and the last visited lesson
  persist in `localStorage` (key `sqla.progress.v1`).

## SQL dialect

The editor is **SQLite**, not MySQL/PostgreSQL. Unsupported syntax fails with the real SQLite error
plus a hint (SHOW TABLES, DESCRIBE, USE, TRUNCATE, TOP, ILIKE, MODIFY COLUMN, GRANT, CREATE
DATABASE). `AUTO_INCREMENT` is accepted by SQLite but ignored, so the editor warns instead of
pretending it worked. RIGHT/FULL JOIN, window functions and `DROP COLUMN` work (SQLite 3.39+/3.25+/3.35+).

## Learning features

- Beginner → Advanced path (chapters grouped into three levels), 128 graded practice problems, 20 quizzes.
- XP, levels, daily streak, 18-week activity heatmap and 13 achievements, all stored in the browser (`sqla.progress.v1`).
- Comfortable dark-by-default theme with a light option, adjustable text size, keyboard navigation (← / → between pages, ⌘K search) and reduced-motion support.
