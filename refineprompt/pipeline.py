#!/usr/bin/env python3
"""Question QC pipeline for assignment_format.md (v2, LeetCode style).

parse -> lint (+ run every Example against the reference solution) -> LLM QC -> report
Usage:  python3 pipeline.py question_bank/coding/q1_common_prefix.md [--no-llm]
        python3 pipeline.py question_bank/sql/      (one folder)
        python3 pipeline.py question_bank/          (everything)
Env:    ANTHROPIC_API_KEY (unless --no-llm)
"""
import argparse, ast, json, re, sqlite3, subprocess, sys, tempfile
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).parent
MODEL = "claude-sonnet-5-5"
REQUIRED = {
    "SQL": ["Context", "Description", "Key Terms", "Tables", "Output Description", "Examples", "Solution", "Solution Explanation"],
    "CODING": ["Context", "Description", "Key Terms", "Function Signature", "Input Description", "Output Description",
               "Examples", "Solution", "Solution Explanation"],
    "PYTHON_LIB": ["Context", "Description", "Key Terms", "Function Signature", "Input Description",
                   "Output Description", "Examples", "Solution", "Solution Explanation"],
    "MCQ": ["Context", "Description", "Option 1", "Option 2", "Option 3", "Option 4", "Correct Answer", "Options Explanation"],
    "SUBJECTIVE": ["Context", "Description", "Key Terms", "Sample Input and Output", "Starter Code", "Answer Explanation",
                   "Submission Requirements"],
    "ASSIGNMENT": ["Context", "Description", "Task", "Output", "Starter Code", "Solution", "Solution Explanation"],
}
OPTIONAL = ["Constraints", "Key Terms"]
EXAMPLE_COUNT = 2
JARGON = ["prefix", "suffix", "substring", "subsequence", "palindrome", "anagram", "permutation", "divisor",
          "prime", "offset", "null", "nan", "alias", "aggregate", "dataframe", "dtype", "median", "tie-breaker"]
STORY = ["team", "company", "business", "manager", "customers?", "wants to", "needs to", "plans to", "owner",
         "store", "warehouse", "courier", "finance", "today", "our"]


EASY = {"strictly": "more than / less than", "ascending": "low to high", "descending": "high to low",
        "utilize": "use", "subsequent": "next", "respectively": "(split into two sentences)", "denote": "mean",
        "retain": "keep", "retrieve": "get", "compute": "find", "consecutive": "in a row", "rescaled": "changed",
        "boundary": "limit", "criteria": "rules", "entire": "whole", "approximately": "about", "determine": "find",
        "obtain": "get", "ensure": "make sure", "additional": "extra", "indicate": "show", "remaining": "left",
        "specified": "given", "initial": "first", "terminate": "stop", "satisfy": "match", "satisfies": "match",
        "inclusive": "included", "otherwise": "if not", "therefore": "so", "tie": "same value"}


US = {"normalize": "normalise", "normalized": "normalised", "normalizing": "normalising", "color": "colour", "colors": "colours",
      "center": "centre", "centers": "centres", "meter": "metre", "meters": "metres", "kilometer": "kilometre",
      "organize": "organise", "analyze": "analyse", "recognize": "recognise", "favorite": "favourite",
      "behavior": "behaviour", "gray": "grey", "math": "maths", "license": "licence", "catalog": "catalogue",
      "defense": "defence", "program": "programme (for a show/scheme)", "traveled": "travelled", "labeled": "labelled",
      "cancelled": None, "canceled": "cancelled", "dollars": "rupees", "dollar": "rupee", "cents": "paise"}


# ---------- Stage 1: parse ----------
def parse(text):
    m = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    if not m: raise SystemExit("Missing front matter (--- ... ---)")
    meta = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(":")
        meta[k.strip()] = v.split("#")[0].strip()
    sections, cur = {}, None
    for line in m.group(2).splitlines():
        if line.startswith("## "): cur = line[3:].strip(); sections[cur] = []
        elif cur: sections[cur].append(line)
    return meta, {k: "\n".join(v).strip() for k, v in sections.items()}


def md_rows(block):
    rows = []
    for line in block.splitlines():
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if not all(re.fullmatch(r":?-{2,}:?", c) for c in cells): rows.append(cells)
    return rows


def md_tables(block):
    """'### name' + markdown table -> {name: (header, rows)}"""
    out, name, buf = {}, None, []
    def flush():
        r = md_rows("\n".join(buf))
        if name and r: out[name] = (r[0], r[1:])
    for line in block.splitlines():
        if line.startswith("### "): flush(); name, buf = line[4:].strip(), []
        else: buf.append(line)
    flush()
    return out


def named_tables(block):
    """'`name` table:' line followed by a markdown table -> {name: (header, rows)}"""
    out, name, buf = {}, None, []
    def flush():
        r = md_rows("\n".join(buf))
        if name and r: out[name] = (r[0], r[1:])
    for line in block.splitlines():
        m = re.match(r"\s*`?(\w+)`?\s*(table)?\s*:?\s*$", line)
        if not line.startswith("|") and m and line.strip(): flush(); name, buf = m.group(1), []
        else: buf.append(line)
    flush()
    return out


def code(block):
    m = re.search(r"```\w*\n(.*?)```", block, re.S)
    return m.group(1).strip() if m else block.strip().strip("`").strip()


def examples(block):
    out = []
    for part in re.split(r"^### ", block, flags=re.M)[1:]:
        title, _, body = part.partition("\n")
        f = {"title": title.strip()}
        for key in ("Input", "Output", "Explanation"):
            m = re.search(rf"\*\*{key}:\*\*(.*?)(?=\n?\*\*(?:Input|Output|Explanation):\*\*|\Z)", body, re.S)
            f[key] = m.group(1).strip() if m else ""
        out.append(f)
    return out


# ---------- Stage 2: lint ----------
def norm(v):
    if v is None: return "NULL"
    s = str(v).strip().strip("`")
    try: return str(float(s)).rstrip("0").rstrip(".") if "." in s else s
    except ValueError: return s


def run_py(prog):
    with tempfile.TemporaryDirectory() as d:
        return subprocess.run([sys.executable, "-I", "-c", prog], capture_output=True, text=True, timeout=10, cwd=d)


def terms_lint(s, add):
    kt = s.get("Key Terms", "")
    defined = {m.group(1).lower() for m in re.finditer(r"\*\*(.+?)\*\*", kt)}
    for line in kt.splitlines():
        m = re.match(r"\s*-\s*\*\*(.+?)\*\*\s*:\s*(.+)", line)
        if m and len(m.group(2).split()) > 25:
            add("C14", "MINOR", f"Key term '{m.group(1)}' is {len(m.group(2).split())} words (max 25).")
        elif line.strip() and not m and not re.match(r"\s*-\s*None", line):
            add("C14", "MINOR", f"Key Terms line not in '- **term**: meaning' form: {line.strip()[:50]}")
    scan = " ".join(s.get(k, "") for k in ("Context", "Description", "Task", "Output Format", "Input Description", "Output Description", "Constraints")).lower()
    for d in sorted(defined):
        if not re.search(rf"\b{re.escape(d)}", " ".join(s.get(k, "") for k in ("Context", "Description", "Task", "Output Format", "Input Description", "Output Description", "Constraints", "Notes", "Option 1", "Option 2", "Option 3", "Option 4", "Submission Requirements")).lower()):
            add("C14", "MAJOR", f"Key term '{d}' is defined but never used in the question text. Remove it or use it.")
    for w in JARGON:
        if re.search(rf"(?<![\w-]){re.escape(w)}(?![\w-])", scan) and not any(w in d for d in defined):
            add("C14", "MAJOR", f"Jargon '{w}' used but not defined in ## Key Terms.")


def cell(v):
    if v in ("NULL", "None", ""): return None
    try: return ast.literal_eval(v)
    except (ValueError, SyntaxError): return v


def parse_input(inp):
    """Raw Input: one value per line, in parameter order. A markdown table counts as one item (a DataFrame)."""
    text = code(inp) if "```" in inp else inp
    items, buf = [], []
    for line in text.splitlines() + [""]:
        if line.startswith("|"): buf.append(line); continue
        if buf:
            rows = md_rows("\n".join(buf)); items.append(("table", rows[0], rows[1:])); buf = []
        if line.strip(): items.append(("value", line.strip()))
    return items


def lib_setup(items, sf):
    """Positional items -> Python setup code. Lists become np.array when the parameter is typed np.ndarray;
    tables become pd.DataFrame."""
    lines = ["import numpy as np", "import pandas as pd"]
    for a, it in zip(sf.args.args, items):
        ann = ast.unparse(a.annotation) if a.annotation else ""
        if it[0] == "table":
            hdr, rows = it[1], it[2]
            lines.append(f"{a.arg} = pd.DataFrame({ {h: [cell(r[k]) for r in rows] for k, h in enumerate(hdr)} !r})")
        elif ann.endswith("ndarray"): lines.append(f"{a.arg} = np.array({it[1]})")
        else: lines.append(f"{a.arg} = {it[1]}")
    return "\n".join(lines)


def function_lint(meta, s, exs, add):
    sig, sol = code(s["Function Signature"]), code(s["Solution"])
    if meta["type"] == "CODING" and meta.get("language", "Python") not in ("Python", "any"):
        add("K6", "INFO", f"Solution language is {meta['language']}; example execution skipped."); return
    try: sf = next(n for n in ast.walk(ast.parse(sig)) if isinstance(n, ast.FunctionDef))
    except (SyntaxError, StopIteration): add("K1", "BLOCKER", "Function Signature is not a valid Python def."); return
    params = [a.arg for a in sf.args.args]
    if sf.returns is None or any(a.annotation is None for a in sf.args.args):
        add("K1", "MAJOR", "Signature needs type hints on every parameter and the return value.")
    if "no need to take input" not in s["Function Signature"].lower():
        add("K1", "MINOR", "Function Signature is missing the standard note: 'No need to take input...'.")
    if re.search(r"\binput\(|sys\.stdin", sol): add("K1", "MAJOR", "Solution reads stdin; use the function parameters.")
    try: tree = ast.parse(sol)
    except SyntaxError as e: add("K6", "BLOCKER", f"Solution syntax error: {e}"); return
    sol_f = next((n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == sf.name), None)
    if not sol_f: add("K6", "BLOCKER", f"Solution does not define `{sf.name}`."); return
    if [a.arg for a in sol_f.args.args] != params: add("K6", "BLOCKER", "Solution parameters differ from the Signature.")
    for a in params:
        if f"`{a}`" not in s.get("Input Description", ""):
            add("K2", "MAJOR", f"Input Description does not explain parameter `{a}`.")
    ok = 0
    for e in exs:
        if not e["Input"] or not e["Output"]: continue
        items = parse_input(e["Input"])
        if len(items) != len(params):
            add("K4", "MAJOR", f"{e['title']}: Input has {len(items)} line(s) but the function takes {len(params)} parameter(s) {params}."); continue
        if meta["type"] == "CODING":
            if any(it[0] == "table" for it in items): add("K4", "MAJOR", f"{e['title']}: tables are only for PYTHON_LIB."); continue
            prog = f"{sol}\nprint(repr({sf.name}({', '.join(it[1] for it in items)})))"
        else:
            prog = f"{lib_setup(items, sf)}\n{sol}\nprint({sf.name}({', '.join(params)}))"
        try: r = run_py(prog)
        except subprocess.TimeoutExpired: add("K6", "BLOCKER", f"{e['title']}: timed out (10s)."); continue
        if r.returncode:
            err = (r.stderr.strip().splitlines() or ["error"])[-1]
            add("K6", "INFO" if "ModuleNotFoundError" in err else "BLOCKER",
                f"{e['title']}: run failed: {err}" + (" (library not installed here, skipped)" if "ModuleNotFoundError" in err else ""))
            continue
        want = code(e["Output"])
        if meta["type"] == "CODING":
            try: same = ast.literal_eval(r.stdout.strip()) == ast.literal_eval(want)
            except (ValueError, SyntaxError): same = r.stdout.strip() == want
        else: same = [l.rstrip() for l in r.stdout.strip().splitlines()] == [l.rstrip() for l in want.splitlines()]
        if same: ok += 1
        else: add("K4", "BLOCKER", f"{e['title']}: solution gives {r.stdout.strip()!r}, Output says {want!r}")
    if ok: add("K4", "PASS", f"{ok}/{len(exs)} Examples reproduced by the reference solution.")


def sql_lint(s, exs, add):
    schema = md_tables(s["Tables"])
    for t, (hdr, rows) in schema.items():
        if hdr[:3] != ["Column", "Type", "Meaning"]: add("S1", "MAJOR", f"Table {t}: need Column|Type|Meaning header")
        if any(len(r) > 2 and not r[2] for r in rows): add("S1", "MINOR", f"Table {t}: a column has no meaning")
    sol = code(s["Solution"])
    if re.search(r"LIMIT|OFFSET", sol, re.I):
        o = re.search(r"ORDER BY(.+?)(LIMIT|;|$)", sol, re.I | re.S)
        if not o: add("S5", "BLOCKER", "LIMIT/OFFSET without ORDER BY: non-deterministic.")
        elif "id" not in [k.strip().split()[0].lower() for k in o.group(1).split(",")]:
            add("S5", "MAJOR", "Paged sort lacks a unique tie-breaker such as id.")
    notes = " ".join(s.get(k, "") for k in ("Description", "Output Description", "Constraints"))
    if re.search(r"IS NULL", sol, re.I) and "NULL" not in notes: add("S6", "MAJOR", "Solution handles NULL; Notes don't mention it.")
    if re.search(r"\bLIKE\b", sol, re.I) and "case" not in notes.lower():
        add("S6", "MINOR", "SQLite LIKE ignores case; say whether that is intended.")
    ok = 0
    for e in exs:
        if not e["Input"] or not e["Output"]: continue
        data = named_tables(e["Input"])
        con = sqlite3.connect(":memory:")
        for t, (_, rows) in schema.items():
            con.execute(f"CREATE TABLE {t} ({', '.join(f'{r[0]} {r[1]}' for r in rows)})")
        bad = [t for t in data if t not in schema]
        if bad: add("S2", "BLOCKER", f"{e['title']}: Input has unknown table(s) {bad}"); continue
        for t, (hdr, rows) in data.items():
            if len(rows) < 4: add("S2", "MINOR", f"{e['title']}: table {t} has {len(rows)} rows (want 4-8).")
            for r in rows: con.execute(f"INSERT INTO {t} ({','.join(hdr)}) VALUES ({','.join('?'*len(hdr))})",
                                       [None if c == "NULL" else c for c in r])
        try: cur = con.execute(sol.rstrip(";")); got = cur.fetchall(); cols = [d[0] for d in cur.description]
        except sqlite3.Error as err: add("S9", "BLOCKER", f"{e['title']}: solution fails: {err}"); continue
        rows_ = md_rows(e["Output"])
        if not rows_: add("S9", "BLOCKER", f"{e['title']}: Output is not a markdown table"); continue
        for c in cols:
            if f"`{c}`" not in s["Output Description"]: add("S11", "MAJOR", f"Output column `{c}` not named in Output Description.")
        if rows_[0] != cols: add("S4", "BLOCKER", f"{e['title']}: Output columns {rows_[0]} != solution columns {cols}")
        elif [[norm(c) for c in r] for r in rows_[1:]] != [[norm(c) for c in r] for r in got]:
            add("S9", "BLOCKER", f"{e['title']}: solution output differs.\n   got: {[list(map(norm, r)) for r in got]}\n   expected: {[list(map(norm, r)) for r in rows_[1:]]}")
        else: ok += 1
    if ok: add("S9", "PASS", f"{ok}/{len(exs)} Examples reproduced by the reference solution.")


def words_lint(s, exs, add):
    parts = [s.get(k, "") for k in ("Context", "Description", "Task", "Output Format", "Input Description", "Output Description", "Notes", "Key Terms", "Option 1", "Option 2", "Option 3", "Option 4", "Options Explanation", "Submission Requirements", "Answer Explanation", "Output")]
    parts += [e["Explanation"] for e in exs]
    text = re.sub(r"`[^`]*`", " ", "\n".join(parts))
    for w, alt in EASY.items():
        if w == "tie" and re.search(r"\btie\b", s.get("Key Terms", ""), re.I): continue
        if re.search(rf"\b{w}\b", text, re.I): add("W1", "MINOR", f"Hard word '{w}'. Try: {alt}.")
    for w, alt in US.items():
        if alt and re.search(rf"\b{w}\b", text, re.I): add("W3", "MINOR", f"US wording '{w}'. Indian English: {alt}.")
    for sent in re.split(r"(?<=[.!?])\s+|\n", text):
        n = len(sent.split())
        if n > 28: add("W2", "MINOR", f"Long sentence ({n} words). Split it: \"{sent.strip()[:60]}...\"")


def mcq_lint(s, add):
    opts = [s.get(f"Option {i}", "").strip() for i in range(1, 5)]
    if len({o.lower() for o in opts}) < 4: add("M1", "BLOCKER", "The 4 options must be 4 different answers.")
    m = re.fullmatch(r"\D*([1-4])\D*", s.get("Correct Answer", "").strip())
    if not m: add("M2", "BLOCKER", "Correct Answer must name exactly one option, like 'Option 3'.")
    ex = s.get("Options Explanation", "")
    for i in range(1, 5):
        if not re.search(rf"Option {i}\b", ex): add("M3", "MAJOR", f"Options Explanation does not explain Option {i}.")
    if m:
        n = m.group(1)
        if not re.search(rf"Option {n}[^\n]*Correct", ex): add("M4", "MAJOR", f"Explain why Option {n} is correct (start with 'Correct').")
        for i in "1234":
            if i != n and not re.search(rf"Option {i}[^\n]*Wrong", ex): add("M4", "MAJOR", f"Explain why Option {i} is wrong (start with 'Wrong').")
    if not re.search(r"\?|which|what|find|choose|select", s.get("Description", ""), re.I):
        add("M5", "MINOR", "Description should end with a clear question (Which ...? What ...?).")
    if m and opts:
        L = [len(o) for o in opts]
        if L[int(m.group(1)) - 1] == max(L) and max(L) > 1.8 * sorted(L)[-2]:
            add("M6", "MINOR", "The correct option is much longer than the others; learners may guess it.")
    if sum(1 for o in opts if re.search(r"(?i)all of the above|none of the above", o)): add("M7", "MINOR", "Avoid 'all / none of the above'.")


def assign_lint(s, add):
    task = s.get("Task", "")
    subs = re.findall(r"(?m)^\s*\**Sub-task (\d+)", task)
    if len(subs) < 2: add("A1", "MAJOR", "Task must be divided into sub-tasks written as '**Sub-task 1: ...**', '**Sub-task 2: ...**'.")
    if [int(x) for x in subs] != list(range(1, len(subs) + 1)): add("A1", "MAJOR", "Sub-tasks must be numbered 1, 2, 3 ... in order.")
    starter, sol = fences(s.get("Starter Code", "")), fences(s.get("Solution", ""))
    if not starter or not sol: add("A2", "BLOCKER", "Starter Code and Solution must each be a fenced code block."); return
    if "TODO" not in starter[0]: add("A2", "MAJOR", "Starter Code must mark the gaps with TODO.")
    if "TODO" in sol[0]: add("A2", "BLOCKER", "Solution still contains a TODO.")
    if starter[0] == sol[0]: add("A2", "BLOCKER", "Solution is the same as the Starter Code.")
    missing = [l.strip() for l in starter[0].splitlines() if l.strip() and "TODO" not in l and l.strip() not in sol[0]]
    for l in missing[:3]: add("A3", "MAJOR", f"Solution changes a fixed Starter Code line: {l[:60]}")
    if "python" in s.get("Starter Code", "")[:20]:
        try: ast.parse(starter[0])
        except SyntaxError as e: add("A2", "MAJOR", f"Starter Code has a syntax error: {e.msg}")
    ex = s.get("Solution Explanation", "")
    for i in subs:
        if not re.search(rf"Sub-task {i}\b", ex): add("A4", "MAJOR", f"Solution Explanation does not explain Sub-task {i}.")
    if not re.search(r"(?i)common mistake", ex): add("A5", "MINOR", "Add a short 'Common mistakes' note to the Solution Explanation.")
    if not fences(s.get("Output", "")): add("A6", "MAJOR", "Output should show the shape of the expected answer in a code block.")


def fences(text):
    return [m.strip() for m in re.findall(r"```\w*\n(.*?)```", text, re.S)]


def subj_lint(s, add):
    sio = s.get("Sample Input and Output", "")
    blocks = fences(sio)
    if len(blocks) != 2 or not re.search(r"Input", sio) or not re.search(r"Output", sio):
        add("J1", "BLOCKER", "Sample Input and Output needs one **Input:** block and one **Output:** block."); return
    starter = fences(s.get("Starter Code", ""))
    if not starter: add("J2", "BLOCKER", "Starter Code must be a ```python block."); return
    try: ast.parse(starter[0])
    except SyntaxError as e: add("J2", "BLOCKER", f"Starter Code has a syntax error: {e.msg} (line {e.lineno})."); return
    if "..." not in starter[0] and "# TODO" not in starter[0] and "# write" not in starter[0].lower():
        add("J2", "MAJOR", "Starter Code should leave a clear gap for the learner (`...` or a '# write your code here' comment).")
    ans = fences(s.get("Answer Explanation", ""))
    if not ans: add("J3", "BLOCKER", "Answer Explanation needs the full working answer in a ```python block."); return
    try: r = run_py(ans[0])
    except subprocess.TimeoutExpired: add("J3", "BLOCKER", "Answer code timed out (10s)."); return
    if r.returncode: add("J3", "BLOCKER", "Answer code failed: " + (r.stderr.strip().splitlines() or ["error"])[-1]); return
    if [l.rstrip() for l in r.stdout.strip().splitlines()] == [l.rstrip() for l in blocks[1].splitlines()]:
        add("J3", "PASS", "Answer code runs and prints exactly the Sample Output.")
    else: add("J3", "BLOCKER", f"Answer code prints {r.stdout.strip()!r}, Sample Output says {blocks[1]!r}")
    ex = s.get("Answer Explanation", "")
    if "Step 1" not in ex: add("J4", "MAJOR", "Answer Explanation must be written as Step 1, Step 2, ...")
    sub = s.get("Submission Requirements", "")
    if len(re.findall(r"(?m)^\s*[-*\d]", sub)) < 3: add("J5", "MAJOR", "Submission Requirements need a list: what to submit, the rules, and the format.")
    if not re.search(r"(?i)submit", sub): add("J5", "MINOR", "Say clearly what the learner must submit.")


def lint(meta, s):
    f = []
    add = lambda i, sev, msg: f.append({"id": i, "severity": sev, "finding": msg})
    qtype = meta.get("type", "")
    if qtype not in REQUIRED: add("L0", "BLOCKER", f"Unknown type '{qtype}'"); return f
    for h in REQUIRED[qtype]:
        if not s.get(h): add("L1", "BLOCKER", f"Missing or empty section: ## {h}")
    for k in ("title", "difficulty", "topics"):
        if not meta.get(k): add("L1", "MINOR", f"Front matter missing: {k}")
    d = s.get("Description", "")
    ctx = s.get("Context", "")
    if ctx and not 25 <= len(ctx.split()) <= 80: add("L4", "MINOR", f"Context is {len(ctx.split())} words (target 25-80, simple and short).")
    if ctx and re.search(r"```" if meta.get("type") == "MCQ" else r"```|\bnp\.|\bpd\.", ctx): add("L4", "MINOR", "Context should be plain words, no code.")
    scenario = meta.get("style") == "scenario"
    lo, hi = (40, 120) if scenario else ((10, 80) if qtype in ("MCQ", "SUBJECTIVE") else ((20, 150) if qtype == "ASSIGNMENT" else (20, 80)))
    if not lo <= len(d.split()) <= hi: add("L2", "MINOR", f"Description is {len(d.split())} words (target {lo}-{hi}).")
    story = [m for m in STORY if re.search(rf"\b{m}\b", d, re.I)]
    if story and not scenario: add("L3", "MAJOR", f"Description reads like a story ({', '.join(story)}). State the problem directly.")
    if scenario and not re.search(r"\b(find|return|list|write|count|show|get)\b", d.split(".")[-2] if d.count(".") > 1 else d, re.I):
        add("L3", "MINOR", "Scenario should end with one plain sentence saying exactly what to return (Find / Return ...).")
    exs = examples(s.get("Examples", ""))
    if qtype not in ("MCQ", "SUBJECTIVE", "ASSIGNMENT") and len(exs) != EXAMPLE_COUNT: add("E1", "MAJOR", f"{len(exs)} Example(s); the format needs exactly {EXAMPLE_COUNT} (one normal, one edge case).")
    extra = [h for h in s if h not in REQUIRED[qtype] + OPTIONAL + ["Tables"]]
    for h in extra: add("L5", "MINOR", f"Section '## {h}' is not in the final structure. Remove it or move its content into Description / Constraints.")
    se = s.get("Solution Explanation", "") if qtype in ("SQL", "CODING", "PYTHON_LIB") else ""
    if se:
        if "Step 1" not in se: add("SE1", "MAJOR", "Solution Explanation must be written as Step 1, Step 2, ...")
        if not re.search(r"Example 1|Example 2", se): add("SE2", "MAJOR", "Solution Explanation must walk through 1 Example (a dry run).")
        if qtype != "SQL":
            if not re.search(r"(?i)\b(set up|initiali[sz]e|start)", se): add("SE3", "MAJOR", "Step 1 must set up (initialise) the variables.")
            if not re.search(r"(?i)for loop", se): add("SE4", "MAJOR", "Solution Explanation must explain the for loop.")
            if not re.search(r"(?m)^\s+for\s", code(s.get("Solution", ""))): add("SE5", "MAJOR", "Solution should use a simple for loop so beginners can follow it.")
    for e in exs:
        for k in ("Input", "Output"):
            if not e[k]: add("E2", "BLOCKER", f"{e['title']}: missing **{k}:**")
        if not e["Explanation"]: add("E2", "MAJOR", f"{e['title']}: missing **Explanation:**")
    if any(x["severity"] == "BLOCKER" for x in f): return f
    if s.get("Key Terms"): terms_lint(s, add)
    words_lint(s, exs, add)
    if qtype == "MCQ": mcq_lint(s, add)
    elif qtype == "SUBJECTIVE": subj_lint(s, add)
    elif qtype == "ASSIGNMENT": assign_lint(s, add)
    elif qtype == "SQL": sql_lint(s, exs, add)
    else: function_lint(meta, s, exs, add)
    return f


# ---------- Stage 3: LLM QC ----------
def llm_qc(meta, text, findings):
    import anthropic
    user = (f"DECLARED_TYPE: {meta.get('type')}\n\nLINT_FINDINGS:\n{json.dumps(findings, indent=2)}"
            f"\n\nQUESTION:\n<question>\n{text}\n</question>")
    msg = anthropic.Anthropic().messages.create(
        model=MODEL, max_tokens=8000, system=(ROOT / "qc_prompt.md").read_text(),
        messages=[{"role": "user", "content": user}])
    return "".join(b.text for b in msg.content if b.type == "text")


# ---------- Stage 4: report ----------
def run(path, use_llm):
    text = path.read_text()
    meta, s = parse(text)
    findings = lint(meta, s)
    bad = [x for x in findings if x["severity"] == "BLOCKER"]
    head = ["## Stage 2: automated lint", "| ID | Severity | Finding |", "|---|---|---|"]
    head += [f"| {x['id']} | {x['severity']} | {x['finding']} |" for x in findings] or ["| - | - | no issues |"]
    out = [f"# QC report: {meta.get('title')}",
           f"_Type: {meta.get('type')} | Difficulty: {meta.get('difficulty')} | {datetime.now():%Y-%m-%d %H:%M}_", ""] + head
    out += ["", "## Stage 3: LLM QC", llm_qc(meta, text, findings) if use_llm else "Skipped (--no-llm)."]
    dest = ROOT / "reports" / path.parent.name / f"{path.stem}.md"
    dest.parent.mkdir(parents=True, exist_ok=True); dest.write_text("\n".join(out))
    print(f"{path.name}: {len(bad)} blocker(s), {len(findings)} finding(s) -> {dest}")
    if not use_llm or bad: print("\n".join(head)); print()
    return not bad


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("target"); ap.add_argument("--no-llm", action="store_true")
    a = ap.parse_args(); t = Path(a.target)
    files = sorted(t.rglob("*.md")) if t.is_dir() else [t]
    sys.exit(0 if all([run(p, not a.no_llm) for p in files]) else 1)
