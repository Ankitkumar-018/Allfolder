# Contributing to the LO bank

How to add, change and retire learning objectives.

Read [README.md](README.md) first — it defines what an LO is and how big one should be. Everything here assumes you know that.

---

## What if the LO I need doesn't exist?

**Raise a request. Do not map to the nearest close-enough LO.**

This is the moment the whole system either holds or breaks. An unmapped row flagged as missing is honest data. A row mapped to something approximate is corrupt data that looks fine — and nobody will ever find it.

If you're mid-syllabus and blocked: **leave it unmapped, flag the row, keep going.** Requests are picked up in the weekly review.

---

## How do I add a new LO?

Three steps, deliberately different in friction:

| Step | Who | How |
|---|---|---|
| **Request** | Anyone | A row in the request sheet. Low friction on purpose |
| **Author** | Anyone comfortable with git | Raise a PR against this repo |
| **Approve** | *[Aman Vats]* or *[Deputy]* only | Merge |

The split matters. If raising a PR were the only way to flag a gap, people mid-syllabus at a deadline wouldn't do it — they'd map to something close enough and the data would quietly rot. Requesting has to be nearly free; landing one is where the bar sits.

### PR checklist

Failing any one of these is a rejection:

- [ ] Verb is on the list in `verbs.csv`, and it is the first word
- [ ] One verb only
- [ ] ≤20 words
- [ ] Object is concrete — not a tool name, not the session title
- [ ] **Evidence line present** — the artifact *and* the marking rule
- [ ] Not a near-duplicate of an existing LO (search `lo_bank.csv` before writing)
- [ ] If it's a level-5 verb, it names a **checkable** criterion
- [ ] ID continues the area's sequence — next number, never a gap-fill

### Before you write a new one, check it isn't already there

If the skill exists in another area, **don't write a second row.** Add your area code to that row's `also_areas` instead. See §6 of the README.

---

## How do I change or retire an LO?

| Change | What to do |
|---|---|
| Typo, or clearer wording, same meaning | Edit in place — **same ID** |
| The meaning changes | **New ID.** Retire the old one, `superseded_by` → the replacement |
| No longer taught anywhere | Set `status` to `retired`. **Never delete the row** |
| Same skill exists in two areas | Keep one, tag it with both areas, retire the other pointing at the survivor |

Rule of thumb: **if the evidence line still applies, it's the same LO.**

### Why we never delete

A syllabus somewhere may already cite `PY-014`. Delete the row and that citation silently points at nothing — or worse, at whatever later takes the number. Retiring keeps the history readable and the pointer intact.

---

## Won't an LO spill across two classes?

Often — and that's correct, not a flaw.

Teaching has a shape: introduce, practise, assess. That's spread over time by nature. Making LOs smaller doesn't fix it; you just get more LOs each touching two or three classes.

That's why each mapping carries a role:

```
LO ──introduces──▶  week 3 class
   ──develops────▶  week 5 class
   ──assesses────▶  week 7 project
```

*"Introduced in week 3, assessed in week 7"* is the truth, recorded accurately.

And it's useful: **an LO that's introduced but never assessed anywhere is a real finding** we currently can't see.

---

## What not to propose

These are out of scope by decision, not by oversight. A PR adding them will be closed.

- **Per-student mastery tracking.** Different product, different data-protection posture
- **Accreditation / CO-PO mapping** — until an institute asks for it in writing
- **A hand-built prerequisite graph.** Ordering comes from teaching sequence; a hand-maintained copy goes stale and then lies confidently
- **Bloom level as a field you type.** It's derived from the verb
- **Tool names as LO objects.** *"Apply Pandas"* is a timetable entry, not an objective

---
