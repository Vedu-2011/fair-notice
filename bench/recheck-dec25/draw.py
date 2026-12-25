"""Step 1: draw the 60 pairs BEFORE any checking.

All 20 live "Not found online" pairs, plus 20 "Found" and 20 "Can't tell" drawn with a fixed seed from the pairs that no
earlier check used (Dec 14: 80 pairs, Dec 17: 79 pairs, Dec 19: 120 pairs). Writes sample.json (with Fair Notice's
answers: checkers never see it) and prompts-input.json (id, name, county, site, language: all a checker or the chatbot
may be told). Same seed, same data: same draw.
"""
import csv
import json
import random
import subprocess
from collections import Counter
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SEED = 20261225
PER_GROUP = 20
SITES_CSV = Path.home() / "Hackathons/_data/fairnotice/backup_500/out-honor/districts.csv"
WRITTEN = {"Mandarin": "Chinese", "Cantonese": "Chinese"}  # earlier samples may use CDE's spoken names


def earlier_pairs():
    dec14 = json.loads((ROOT / "bench/sample-seed.json").read_text())["items"]
    dec17 = json.loads((ROOT / "bench/sample-dec17.json").read_text())["items"]
    dec19 = json.loads(subprocess.check_output(
        ["git", "show", "origin/next:bench/validation/sample-r2.json"], cwd=ROOT))["items"]
    used = {}
    for label, items in (("Dec 14", dec14), ("Dec 17", dec17), ("Dec 19", dec19)):
        for i in items:
            language = i["language"].split(" (")[0]
            key = (i["districtCds"], WRITTEN.get(language, language))
            used[key] = used.get(key, []) + [label]
    return used


def main():
    findings = json.loads((ROOT / "public-data/live/findings.json").read_text())
    districts = {d["cds"]: d for d in json.loads((ROOT / "public-data/live/districts.json").read_text())}
    with SITES_CSV.open(encoding="utf-8", newline="") as handle:
        sites = {int(r["cds"]): r["site_url"] for r in csv.DictReader(handle)}
    used = earlier_pairs()
    rng = random.Random(SEED)
    picked = [f for f in findings if f["verdict"] == "Not found online"]
    pools = {}
    for verdict in ("Found", "Can't tell"):
        pool = sorted((f for f in findings if f["verdict"] == verdict and (f["districtCds"], f["language"]) not in used),
                      key=lambda f: (f["districtCds"], f["language"]))
        pools[verdict] = len(pool)
        picked = picked + rng.sample(pool, PER_GROUP)
    rng.shuffle(picked)
    items = [{
        "id": f"R{n:02d}", "districtCds": f["districtCds"], "district": districts[f["districtCds"]]["name"],
        "county": districts[f["districtCds"]]["county"], "siteUrl": sites[int(f["districtCds"][:7])],
        "language": f["language"], "verdict": f["verdict"], "evidenceBasis": f.get("evidenceBasis"),
        "reason": f["reason"], "evidence": f["evidence"],
        "earlierChecks": used.get((f["districtCds"], f["language"]), []),
    } for n, f in enumerate(picked, 1)]
    out = {"seed": SEED, "drawnAt": datetime.now().astimezone().isoformat(timespec="seconds"),
           "source": "public-data/live/findings.json at origin/main 561663a", "poolAfterExcludingEarlierChecks": pools,
           "items": items}
    (HERE / "sample.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    blind = [{k: i[k] for k in ("id", "district", "county", "siteUrl", "language")} for i in items]
    (HERE / "prompts-input.json").write_text(json.dumps(blind, indent=1, ensure_ascii=False) + "\n")
    print(len(items), Counter(i["verdict"] for i in items), "pools", pools)
    print(Counter((i["verdict"], i["language"]) for i in items))
    print("reused:", Counter((i["verdict"], tuple(i["earlierChecks"])) for i in items))
    print("no site:", [i["id"] for i in items if not i["siteUrl"]])


main()
