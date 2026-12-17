"""AI proposes, code decides. Only documents code can't settle go to `claude -p --model haiku`. Every prompt + answer is logged to labels.jsonl.
Code language-ID must agree with the AI, otherwise the verdict is "Can't tell"."""
from __future__ import annotations
import json, os, re, subprocess, hashlib, time
from concurrent.futures import ThreadPoolExecutor
from .paths import ROOT
from .names import LANG_NAMES, NAME_TO_ISO

LABELS = ROOT / "labels.jsonl"
CLAUDE = os.path.expanduser(os.environ.get("FN_CLAUDE_BIN", "~/.local/bin/claude"))
CWD = "/tmp/fn_haiku"
ENV = {**os.environ, "ECC_GATEGUARD": "off", "ECC_HOOK_PROFILE": "minimal", "ECC_DISABLED_HOOKS": "stop:evaluate-session,stop:format-typecheck"}
PROMPT = """You are labelling one document found on a California school district website. Answer ONLY with one JSON object, no other text.

Link text: {link}
File name: {fname}
Page it was linked from: {page}
First part of the document text:
\"\"\"{text}\"\"\"

Return JSON with these keys:
"is_annual_notice": true if this is the yearly parent-rights notice (Education Code 48980) or a parent/student handbook that contains it, else false
"kind": one of "annual-parent-rights", "handbook", "uniform-complaint", "other"
"language": the main language the document is written in, as an English name (e.g. "Spanish"), or null if you cannot tell
"school_year": the school year it is for, like "2026-27", or null if the text does not say"""

def needs_ai(row: dict) -> list[str]:
    """Reasons code cannot settle this document (empty list = code is enough)."""
    if not row.get("fetched") or row.get("format") not in ("pdf", "html"): return []
    why = []
    if not row.get("languages"): why.append("no-language")
    if row.get("kind") in ("annual-parent-rights", "handbook") and not row.get("school_year"): why.append("no-year")
    if row.get("kind") == "other" and (row.get("contains_notice") or (row.get("notice_score") or 0) >= 2): why.append("kind-unclear")
    if len(row.get("languages") or []) > 1 and len(row.get("lang_hints") or []) == 1: why.append("language-mixed")
    return why

def ask(row: dict) -> dict:
    text = (row.get("first_text") or "")[:1200]
    prompt = PROMPT.format(link=row.get("link_text", "")[:120], fname=row["url"].rsplit("/", 1)[-1][:120], page=row.get("page_url", "")[:200], text=text)
    os.makedirs(CWD, exist_ok=True)
    t0 = time.time()
    try:
        p = subprocess.run([CLAUDE, "-p", "--settings", '{"disableAllHooks": true}', "--model", "haiku", "--output-format", "text", "--max-turns", "1", "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}'], input=prompt, capture_output=True, text=True, cwd=CWD, env=ENV, timeout=120)
        answer = p.stdout.strip()
    except (subprocess.SubprocessError, OSError): answer = ""   # claude missing, crashed or timed out: the AI label is skipped, code decides alone
    parsed = None
    m = re.search(r"\{.*\}", answer, re.S)
    if m:
        try: parsed = json.loads(m.group(0))
        except Exception: parsed = None
    return dict(url=row["url"], prompt=prompt, answer=answer, parsed=parsed, secs=round(time.time() - t0, 1), at=time.strftime("%Y-%m-%dT%H:%M:%S%z"))

def load_labels() -> dict:
    out = {}
    if LABELS.exists():
        for line in LABELS.read_text().split("\n"):
            if line.strip():
                d = json.loads(line); out[d["url"]] = d
    return out

def label_all(rows: list[dict], workers: int = 4) -> dict:
    done = load_labels()
    todo = [r for r in rows if needs_ai(r) and r["url"] not in done]
    print("AI labels needed:", len(todo), "already done:", len(done), flush=True)
    with ThreadPoolExecutor(workers) as ex, open(LABELS, "a") as fh:
        for d in ex.map(ask, todo):
            fh.write(json.dumps(d) + "\n"); fh.flush(); done[d["url"]] = d
    return done

def valid_school_year(y) -> bool:
    """Two years in a row, like 2026-27. A span such as 2023-26 is not a school year and the code drops it."""
    m = re.fullmatch(r"(20\d\d)-(\d\d)", str(y or ""))
    return bool(m) and (int(m.group(1)) + 1) % 100 == int(m.group(2))

def apply(row: dict, lab: dict | None) -> dict:
    """Merge AI proposal into the row. Code language-ID wins; a disagreement makes the language verdict "Can't tell"."""
    row = dict(row)
    if not lab or not lab.get("parsed"):
        row["ai"] = None; return row
    a = lab["parsed"]; row["ai"] = a
    ai_iso = NAME_TO_ISO.get(str(a.get("language") or "").strip().lower())
    code = row.get("lang_primary")
    if code is None: row["language_verdict"] = "Can't tell"
    elif ai_iso is None: row["language_verdict"] = "code-only"
    elif ai_iso == code or (code in (row.get("languages") or []) and ai_iso in (row.get("languages") or [])): row["language_verdict"] = "agree"
    else: row["language_verdict"] = "Can't tell"
    if not row.get("school_year") and valid_school_year(a.get("school_year")): row["school_year"] = a["school_year"]; row["year_source"] = "ai"
    if row.get("kind") == "other" and a.get("is_annual_notice") and a.get("kind") in ("annual-parent-rights", "handbook"): row["kind"] = a["kind"]; row["kind_source"] = "ai"
    return row

if __name__ == "__main__":
    # python -m fncrawl.ailabel [@cds-file]  -> AI-label the documents code could not settle (only ones with no label yet; resume-safe)
    import sys
    from .paths import ROOT as _R
    only = set(open(sys.argv[1][1:]).read().split()) if len(sys.argv) > 1 and sys.argv[1].startswith("@") else None
    urls = set()
    for p in sorted((_R / "candidates").glob("*.json")):
        d = json.loads(p.read_text())
        if only is None or d["cds"] in only: urls |= {c["url"] for c in d["candidates"]}
    docs = _R / "docs_cache"
    rows = []
    for u in urls:
        cp = docs / (hashlib.sha1(u.encode()).hexdigest() + ".json")
        if not cp.exists(): continue
        row = json.loads(cp.read_text())
        if row.get("robots_override") or row.get("robots_blocked"): continue   # robots.txt said no: its text is never sent to the AI
        rows.append(row)
    print(len(label_all(rows)), "labels total")
