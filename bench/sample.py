"""Step 2: draw the seeded random sample BEFORE any checking. Writes bench/sample-seed.json (with the crawl's verdicts,
which the checkers never see) and ~/Hackathons/_data/fairnotice/bench/blind-input.json (district, site, language only).

Rules: 40 Not found online + 30 Found + 10 Can't tell. Non-Spanish gets 60% of each group (or all that exist if fewer).
A district can appear more than once (different languages). Seeded, so the same seed gives the same sample.
"""
import json, random
from datetime import datetime
from pathlib import Path

SEED = 20261214
QUOTA = {"Not found online": 40, "Found": 30, "Can't tell": 10}
NON_SPANISH_SHARE = 0.6
DATA = Path.home() / "Hackathons" / "_data" / "fairnotice" / "bench"
HERE = Path(__file__).resolve().parent


def draw(pairs, verdict, n, rng):
    # "Uncoded languages (Other non-English languages)" is a CDE catch-all bucket, not a language a notice can be written in.
    pool = [p for p in pairs if p["verdict"] == verdict and not p["language"].startswith("Uncoded")]
    pool.sort(key=lambda p: (p["districtCds"], p["language"]))
    rng.shuffle(pool)
    want_other = round(n * NON_SPANISH_SHARE)
    picked = []
    for group, take in ((lambda p: p["language"] != "Spanish", want_other), (lambda p: p["language"] == "Spanish", n)):
        for p in pool:
            if len(picked) >= n or take <= 0:
                break
            if group(p) and p not in picked:
                picked.append(p); take -= 1
    # if one group ran short, fill from whatever is left
    for p in pool:
        if len(picked) >= n:
            break
        if p not in picked:
            picked.append(p)
    return picked


def main():
    pairs = json.loads((DATA / "pairs.json").read_text())["pairs"]
    rng = random.Random(SEED)
    sample = []
    for verdict, n in QUOTA.items():
        sample += draw(pairs, verdict, n, rng)
    rng.shuffle(sample)
    items = [{"id": f"P{i+1:02d}", **p} for i, p in enumerate(sample)]
    out = {"seed": SEED, "drawnAt": datetime.now().astimezone().isoformat(timespec="seconds"),
           "quota": QUOTA, "nonSpanishShare": NON_SPANISH_SHARE, "poolSize": len(pairs), "items": items}
    (HERE / "sample-seed.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    blind = [{"id": i["id"], "district": i["district"], "county": i["county"], "siteUrl": i["siteUrl"], "language": i["language"]} for i in items]
    (DATA / "blind-input.json").write_text(json.dumps(blind, indent=1, ensure_ascii=False) + "\n")
    from collections import Counter
    print(len(items), Counter((i["verdict"], i["language"] == "Spanish") for i in items))


main()
