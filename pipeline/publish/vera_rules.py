"""Which PDF/UA-1 rules do the annual notices fail most? (veraPDF, rule by rule.)

The crawl only kept "how many rules failed" per PDF. This reruns veraPDF on the same downloaded files
(annual parent rights notices that were opened, i.e. not skipped for robots.txt) and keeps WHICH rules failed.
Results are cached per file in <crawl>/vera_rules.json, so a rerun only does new files.

Run:  python pipeline/publish/vera_rules.py        (about 1 second per PDF)
"""

import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

DATA = Path.home() / "Hackathons" / "_data" / "fairnotice"
VERA = "/opt/homebrew/bin/verapdf"
BATCH = 40
TOP = 10


def hero_files(source_dir):
    """{notice id: (local pdf path, failedRules the crawl recorded)} for opened annual notices with a veraPDF result."""
    source_dir = Path(source_dir)
    extra = {}
    for line in (source_dir / "notices.extra.jsonl").read_text(encoding="utf-8").splitlines():
        if line.strip():
            row = json.loads(line)
            extra[row["id"]] = row
    out = {}
    for line in (source_dir / "notices.jsonl").read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        n = json.loads(line)
        x = extra.get(n["id"], {})
        verapdf = (n.get("pdf") or {}).get("verapdf")
        if (n["kind"] == "annual-parent-rights" and n["format"] == "pdf" and verapdf
                and not x.get("robotsOverride") and x.get("localPdf") and Path(x["localPdf"]).is_file()):
            out[n["id"]] = (x["localPdf"], verapdf["failedRules"])
    return out


def run_batch(paths):
    """{path: {"failedRules": n, "rules": [[spec, clause, test, description], ...]}} for one veraPDF call."""
    proc = subprocess.run([VERA, "--flavour", "ua1", "--format", "json", "--maxfailuresdisplayed", "1", *paths],
                          capture_output=True, text=True, timeout=1800)
    text = proc.stdout[proc.stdout.find("{"):] if "{" in proc.stdout else ""
    jobs = json.loads(text)["report"]["jobs"]
    out = {}
    for job in jobs:
        result = (job.get("validationResult") or [None])[0]
        if not result:
            continue
        details = result["details"]
        rules = [[s["specification"], s["clause"], s["testNumber"], s["description"]]
                 for s in details.get("ruleSummaries", []) if s.get("status") == "failed"]
        out[job["itemDetails"]["name"]] = {"failedRules": details["failedRules"], "rules": rules}
    return out


def collect(source_dir, cache_path):
    files = hero_files(source_dir)
    cache_path = Path(cache_path)
    cache = json.loads(cache_path.read_text(encoding="utf-8")) if cache_path.is_file() else {}
    todo = sorted({p for p, _ in files.values() if p not in cache})
    for i in range(0, len(todo), BATCH):
        cache.update(run_batch(todo[i:i + BATCH]))
        cache_path.write_text(json.dumps(cache), encoding="utf-8")
        print(f"veraPDF {min(i + BATCH, len(todo))}/{len(todo)}", flush=True)
    return files, cache


def top_rules(files, cache, top=TOP):
    """Most common failed rules: [{rank, rule, description, pdfs}] plus how many PDFs were tested and how many differ from the crawl."""
    counts, descriptions, tested, mismatched = Counter(), {}, 0, 0
    for path, recorded in files.values():
        entry = cache.get(path)
        if entry is None:
            continue
        tested += 1
        if entry["failedRules"] != recorded or len(entry["rules"]) != recorded:
            mismatched += 1
        for spec, clause, test, description in entry["rules"]:
            rule = f"{clause}-{test}"
            counts[rule] += 1
            descriptions[rule] = description
    ranked = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:top]
    return {"tested": tested, "mismatchedWithCrawl": mismatched,
            "rules": [{"rank": i + 1, "rule": rule, "description": descriptions[rule], "pdfsFailing": n}
                      for i, (rule, n) in enumerate(ranked)]}


if __name__ == "__main__":
    crawl = Path(sys.argv[1]) if len(sys.argv) > 1 else DATA / "crawl" / "out-honor"
    files, cache = collect(crawl, crawl.parent / "vera_rules.json")
    print(json.dumps(top_rules(files, cache), indent=1))
