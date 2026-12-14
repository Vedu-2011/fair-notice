"""veraPDF PDF/UA-1 batch runner. Result per file: {profile, passed, failedRules}. Cached in vera_cache.json."""
from __future__ import annotations
import json, subprocess, sys
from pathlib import Path
from .paths import ROOT, PDFS

VERA = "/opt/homebrew/bin/verapdf"
CACHE = ROOT / "vera_cache.json"
BATCH = 40

def load() -> dict:
    return json.loads(CACHE.read_text()) if CACHE.exists() else {}

def run_batch(files: list[str]) -> dict:
    p = subprocess.run([VERA, "--flavour", "ua1", "--format", "json", *files], capture_output=True, text=True, timeout=900)
    out = {}
    txt = p.stdout[p.stdout.find("{"):] if "{" in p.stdout else ""
    try: jobs = json.loads(txt)["report"]["jobs"]
    except Exception: return out
    for j in jobs:
        name = j["itemDetails"]["name"]
        vr = (j.get("validationResult") or [None])[0]
        if not vr: out[name] = {"profile": "PDF/UA-1", "passed": None, "failedRules": None, "error": "no result"}; continue
        out[name] = {"profile": "PDF/UA-1", "passed": bool(vr.get("compliant")), "failedRules": vr["details"]["failedRules"]}
    return out

def run(paths: list[str], workers: int = 4):
    """Batches run in parallel JVMs; one thread owns the cache file."""
    from concurrent.futures import ThreadPoolExecutor, as_completed
    cache = load()
    todo = [p for p in paths if p not in cache]
    chunks = [todo[i:i + BATCH] for i in range(0, len(todo), BATCH)]
    def one(chunk):
        try: res = run_batch(chunk)
        except subprocess.TimeoutExpired:
            res = {}
            for p in chunk:
                try: res.update(run_batch([p]))
                except subprocess.TimeoutExpired: res[p] = {"profile": "PDF/UA-1", "passed": None, "failedRules": None, "error": "timeout"}
        return chunk, res
    done = 0
    with ThreadPoolExecutor(workers) as ex:
        for fut in as_completed([ex.submit(one, c) for c in chunks]):
            chunk, res = fut.result()
            for p in chunk: cache[p] = res.get(p, {"profile": "PDF/UA-1", "passed": None, "failedRules": None, "error": "no output"})
            CACHE.write_text(json.dumps(cache)); done += len(chunk); print("vera", done, "/", len(todo), flush=True)
    return cache

def relevant_pdfs() -> list[str]:
    """PDFs of notice / handbook / complaint-procedure documents, newest year first, then the rest."""
    import hashlib
    from .classify import select
    out, seen = [], set()
    rows = []
    for f in (ROOT / "docs_cache").glob("*.json"):
        r = json.loads(f.read_text())
        if r.get("local_pdf") and r.get("kind") in ("annual-parent-rights", "handbook"): rows.append(r)
    rows.sort(key=lambda r: {"2026-27": 0, "2025-26": 1}.get(r.get("school_year"), 2))
    for r in rows:
        if r["local_pdf"] not in seen: seen.add(r["local_pdf"]); out.append(r["local_pdf"])
    return out

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "relevant"
    run(relevant_pdfs() if mode == "relevant" else sorted(str(p) for p in PDFS.glob("*/*.pdf")))
