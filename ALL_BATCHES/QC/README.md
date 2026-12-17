# LO pipeline (generate + QC)

## Run each week
1. Paste the lecture list into `QC/input/<week>.txt` (ID, title, date, batch; either column order).
2. Run from the ALL_BATCHES folder:

       python3 QC/pipeline.py QC/input/<week>.txt --name 2026-11-30_to_12-06

3. If it says NOT PUBLISHED, open `QC/runs/<week>/pending.csv`, resolve each row, and run again.

The input can also be the LMS export CSV (columns: Lecture ID, Title, Batch, Scheduled).
Each output row has a `batch_title` column (batch | lecture title) for QC.
Every run writes the datewise flag file `Flags/flags_<week>.csv` (missing and skipped lectures), even if nothing is published.

## Steps inside the pipeline
| Step | What stops it |
|---|---|
| 1 Parse | unreadable line, repeated lecture ID |
| 2 Match | batch not in `batch_map.csv`, no exact title match (suggestions are listed) |
| 3 Gate | session without LOs, LO code missing/retired in the bank |
| 4 Generate | only rows that passed 1-3 |
| 5 Verify | ID mismatch, duplicate LO, wrong topic/group_type, conflict with another weekly file |
| 6 Publish | any pending row (unless `--partial`), existing file (unless `--replace`, which backs up) |

Every run checks: input = ready + pending + skipped.
Exit code: 0 published, 1 not published (or input rejected), 2 published partial.
Masterclasses are skipped unless `--include-masterclass` is given.

## Curriculum files
Each batch has its own folder: `Batches/<batch>/`. `batch_map.csv` points there, so edit or replace curricula in these folders.
The copies in the ALL_BATCHES root are not read by the pipeline.

## Resolving pending rows
- **New batch / new curriculum version:** add or edit its line in `batch_map.csv`.
- **Missing LO code:** fix the LO bank or the curriculum.
- **Renamed/revision session, stand-in curriculum, or accepting a missing code:** add a line to `approvals.csv`.
  - `curriculum_file`: blank = the batch's own file
  - `curriculum_session`: the session title exactly as written in the curriculum
  - `allow_missing_codes`: `yes` only if accepted
  - `approved_by`: required, the person who decided

Approvals stay in the file and apply again whenever the same lecture ID is run.

## Files
- `pipeline.py`, `batch_map.csv`, `approvals.csv`, `input/`
- `runs/<week>/` : `register.csv` (how each row was made), `pending.csv`, `staged.csv` (not final), backups
- `qc_lo.py`, `lecture_register.csv`, `qc_report.csv` : audit of the files made before the pipeline
- `build_register.py` : one-time script, do not rerun

## Limits
The pipeline cannot tell whether a curriculum or LO bank is itself wrong, or whether the pasted lecture list is complete.
`batch_map.csv` was seeded from the earlier files: check that each batch points to its latest curriculum version.
