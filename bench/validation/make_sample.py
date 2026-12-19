"""R2 validation sample (job fn4 600). Draws 120 pairs from the CURRENT published findings, stratified by verdict.
Quotas: Found 50, Not found online 20 (that is ALL of them: only 20 exist), Can't tell 50. Seed 20261219.
Writes bench/validation/sample-r2.json (with verdicts; readers never see them) and
~/Hackathons/_data/fairnotice/bench/validation-input-r2.json (what the blind reader gets: id, district, county, site, language).
Run BEFORE any checking. Never redrawn."""
import csv, json, random
from collections import Counter
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = Path.home() / "Hackathons" / "_data" / "fairnotice"
SEED = 20261219
QUOTA = {"Found": 50, "Not found online": 20, "Can't tell": 50}


def main():
    findings = json.loads((ROOT / "public-data/live/findings.json").read_text())
    districts = {d["cds"]: d for d in json.loads((ROOT / "public-data/live/districts.json").read_text())}
    sites = {}
    with (DATA / "crawl" / "districts.csv").open(encoding="utf-8", newline="") as h:
        for r in csv.DictReader(h):
            sites[int(r["cds"])] = r["site_url"]
    rng = random.Random(SEED)
    picked = []
    for verdict, n in QUOTA.items():
        pool = sorted([f for f in findings if f["verdict"] == verdict], key=lambda f: (f["districtCds"], f["language"]))
        rng.shuffle(pool)
        picked += pool[:n]
    rng.shuffle(picked)
    items = []
    for i, f in enumerate(picked, 1):
        d = districts[f["districtCds"]]
        items.append({"id": f"V{i:03d}", "districtCds": f["districtCds"], "district": d["name"], "county": d["county"],
                      "siteUrl": sites.get(int(f["districtCds"][:7]), ""), "language": f["language"],
                      "verdict": f["verdict"], "evidenceBasis": f.get("evidenceBasis"), "reason": f["reason"],
                      "aiDependent": f.get("aiDependent", False),
                      "evidenceUrls": [e["url"] for e in f["evidence"] if e.get("url")]})
    out = {"seed": SEED, "drawnAt": datetime.now().astimezone().isoformat(timespec="seconds"), "quota": QUOTA,
           "population": dict(Counter(f["verdict"] for f in findings)), "items": items}
    (HERE / "sample-r2.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    blind = [{k: i[k] for k in ("id", "district", "county", "siteUrl", "language")} for i in items]
    (DATA / "bench" / "validation-input-r2.json").write_text(json.dumps(blind, indent=1, ensure_ascii=False) + "\n")
    print(len(items), Counter(i["verdict"] for i in items), "no site:", [i["id"] for i in items if not i["siteUrl"]])


main()
