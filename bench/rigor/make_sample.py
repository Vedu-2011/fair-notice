"""AI-rigor check, step 1: draw the seeded random sample of AI-labeled documents BEFORE any second reading.

  python bench/rigor/make_sample.py [N]          (default N = 300)

Frame: every document the AI labeler (claude -p --model haiku) answered for, that still has a cached copy, and whose file
robots.txt did not block (labels on blocked files are never used). The draw is seeded, so the same seed gives the same sample.

Writes, in git:     bench/rigor/sample.json       (seed, frame size, the sampled ids + URLs; no document text)
Writes, outside git: $FN_DATA_DIR/rigor/inputs.json (the exact link text / file name / page / text the AI saw, for the
                     second reader; document text can hold staff names, so it never goes in git)
                     $FN_DATA_DIR/rigor/first-labels.json (the first AI's answers; the second reader never sees this file)
"""
import hashlib
import json
import os
import random
import re
import sys
from datetime import datetime
from pathlib import Path

SEED = 20261217
HERE = Path(__file__).resolve().parent
DATA = Path(os.environ.get("FN_DATA_DIR", Path.home() / "Hackathons/_data/fairnotice")).expanduser()
CRAWL = DATA / "crawl"
OUT = DATA / "rigor"

PROMPT_PARTS = re.compile(
    r"Link text: (?P<link>.*?)\nFile name: (?P<fname>.*?)\nPage it was linked from: (?P<page>.*?)\n"
    r"First part of the document text:\n\"\"\"(?P<text>.*?)\"\"\"\n\nReturn JSON", re.S)


def doc_id(url):
    return hashlib.sha1(url.encode()).hexdigest()[:12]


def frame():
    """Labeled, parsed, cached, not robots-blocked. Sorted by URL so the shuffle is reproducible."""
    rows = []
    for line in (CRAWL / "labels.jsonl").read_text().split("\n"):
        if not line.strip():
            continue
        lab = json.loads(line)
        if not lab.get("parsed"):
            continue
        cp = CRAWL / "docs_cache" / (hashlib.sha1(lab["url"].encode()).hexdigest() + ".json")
        if not cp.is_file():
            continue
        doc = json.loads(cp.read_text())
        if doc.get("robots_override") or doc.get("robots_blocked"):
            continue
        m = PROMPT_PARTS.search(lab["prompt"])
        if not m:
            continue
        rows.append(dict(lab=lab, inputs={k: m.group(k) for k in ("link", "fname", "page", "text")}))
    rows.sort(key=lambda r: r["lab"]["url"])
    return rows


def main(n=300):
    pool = frame()
    rng = random.Random(SEED)
    picked = rng.sample(pool, min(n, len(pool)))
    OUT.mkdir(parents=True, exist_ok=True)
    items = [dict(id=doc_id(r["lab"]["url"]), url=r["lab"]["url"]) for r in picked]
    (HERE / "sample.json").write_text(json.dumps(dict(
        seed=SEED, drawnAt=datetime.now().astimezone().isoformat(timespec="seconds"), frame=len(pool), n=len(items),
        frameRule="AI-labeled (parsed answer), cached, robots.txt did not block the file", items=items), indent=1) + "\n")
    (OUT / "inputs.json").write_text(json.dumps([dict(id=doc_id(r["lab"]["url"]), **r["inputs"]) for r in picked], ensure_ascii=False, indent=1))
    (OUT / "first-labels.json").write_text(json.dumps({doc_id(r["lab"]["url"]): r["lab"]["parsed"] for r in picked}, ensure_ascii=False, indent=1))
    print(f"frame {len(pool)}, sampled {len(items)} (seed {SEED})")


if __name__ == "__main__":
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 300)
