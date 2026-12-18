"""Draw the seeded, language-stratified random sample for the rigor check. Drawn BEFORE any document is read a second time.

  python pipeline/rigor/sample.py [N]       (default 1000)  -> pipeline/rigor/sample.json  (+ inputs/first labels outside git)

Frame: every AI-labeled document that still has a saved copy and that robots.txt did not block (bench/rigor/make_sample.frame()).
Stratify by the first AI's language: every language with at least one label gets up to FLOOR documents first, then the rest of the
sample is filled at random from what is left. Same seed, same sample.
"""
import json
import os
import random
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "bench" / "rigor"))
import make_sample  # noqa: E402  (frame(), doc_id(), data folders)

SEED = 20261219
FLOOR = 5
DEFAULT_N = 1000
NO_LANGUAGE = "(no language given)"


def language_of(row):
    return str((row["lab"]["parsed"] or {}).get("language") or NO_LANGUAGE).strip().lower() or NO_LANGUAGE


def draw(rows, n, seed, floor=FLOOR, key=language_of):
    """Pick n rows: up to `floor` from every stratum first, then fill at random. Returns rows in a stable order."""
    rng = random.Random(seed)
    if n >= len(rows):
        return list(rows)
    strata = {}
    for r in rows:
        strata.setdefault(key(r), []).append(r)
    chosen, chosen_ids = [], set()
    for name in sorted(strata):
        group = strata[name]
        for r in rng.sample(group, min(floor, len(group))):
            chosen.append(r)
            chosen_ids.add(id(r))
    rest = [r for r in rows if id(r) not in chosen_ids]
    chosen += rng.sample(rest, max(0, n - len(chosen)))
    return chosen[:n] if len(chosen) > n else chosen


def main(n=DEFAULT_N):
    rows = make_sample.frame()
    picked = draw(rows, n, SEED)
    picked.sort(key=lambda r: r["lab"]["url"])
    out = make_sample.OUT
    out.mkdir(parents=True, exist_ok=True)
    items = [dict(id=make_sample.doc_id(r["lab"]["url"]), url=r["lab"]["url"]) for r in picked]
    strata = Counter(language_of(r) for r in picked)
    (HERE / "sample.json").write_text(json.dumps(dict(
        seed=SEED, drawnAt=datetime.now().astimezone().isoformat(timespec="seconds"), frame=len(rows), n=len(items), floor=FLOOR,
        frameRule="AI-labeled (parsed answer), saved copy exists, robots.txt did not block the file",
        stratifiedBy="language the first AI gave", languagesInFrame=len({language_of(r) for r in rows}),
        languagesInSample=len(strata), items=items), indent=1, ensure_ascii=False) + "\n")
    (out / "inputs-rigor1000.json").write_text(json.dumps(
        [dict(id=make_sample.doc_id(r["lab"]["url"]), **r["inputs"]) for r in picked], ensure_ascii=False, indent=1))
    (out / "first-labels-rigor1000.json").write_text(json.dumps(
        {make_sample.doc_id(r["lab"]["url"]): r["lab"]["parsed"] for r in picked}, ensure_ascii=False, indent=1))
    print(f"frame {len(rows)}, drawn {len(items)} (seed {SEED}), languages in sample {len(strata)}")


if __name__ == "__main__":
    main(int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_N)
