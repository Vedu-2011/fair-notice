"""Dec 17 FRESH blind sample. Draws from the CURRENT published findings (public-data/live/findings.json), excluding all 80 pairs
of the Dec 14 sample. Quotas: 40 Not found online, 20 Found (opened), 20 Found (link-only); non-Spanish preferred (as many as exist).
Writes bench/sample-dec17.json (with verdicts, which checkers never see) and ~/Hackathons/_data/fairnotice/bench/blind-input-dec17.json.
Run BEFORE any checking."""
import csv, json, random, sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / "pipeline" / "publish"))
sys.path.insert(0, str(ROOT / "pipeline" / "threshold"))
from publish import WRITTEN  # noqa: E402

SEED = 20261217
QUOTA = {"Not found online": 40, "Found-opened": 20, "Found-link-only": 20}
DATA = Path.home() / "Hackathons" / "_data" / "fairnotice"


def group(f):
    return f["verdict"] if f["verdict"] != "Found" else "Found-" + f["evidenceBasis"]


def main():
    old = {(i["districtCds"], WRITTEN.get(i["language"], i["language"]))
           for i in json.loads((HERE / "sample-seed.json").read_text())["items"]}
    findings = json.loads((ROOT / "public-data" / "live" / "findings.json").read_text())
    districts = {d["cds"]: d for d in json.loads((ROOT / "public-data" / "live" / "districts.json").read_text())}
    sites = {}
    with (DATA / "crawl" / "districts.csv").open(encoding="utf-8", newline="") as h:
        for r in csv.DictReader(h):
            sites[int(r["cds"])] = r["site_url"]
    pool_all = [f for f in findings if (f["districtCds"], f["language"]) not in old and group(f) in QUOTA]
    rng = random.Random(SEED)
    picked = []
    for g, n in QUOTA.items():
        pool = sorted([f for f in pool_all if group(f) == g], key=lambda f: (f["districtCds"], f["language"]))
        rng.shuffle(pool)
        # non-Spanish first (as many as exist), then Spanish
        ordered = [f for f in pool if f["language"] != "Spanish"] + [f for f in pool if f["language"] == "Spanish"]
        picked += [{"group": g, **f} for f in ordered[:n]]
    rng.shuffle(picked)
    items = []
    for i, f in enumerate(picked):
        d = districts[f["districtCds"]]
        site = sites.get(int(f["districtCds"][:7]), "")
        items.append({"id": f"F{i+1:02d}", "districtCds": f["districtCds"], "district": d["name"], "county": d["county"],
                      "siteUrl": site, "language": f["language"], "verdict": f["verdict"], "group": f["group"],
                      "evidenceBasis": f.get("evidenceBasis"), "reason": f["reason"],
                      "evidenceUrls": [e["url"] for e in f["evidence"] if e.get("url")]})
    out = {"seed": SEED, "drawnAt": datetime.now().astimezone().isoformat(timespec="seconds"), "quota": QUOTA,
           "excludedOldPairs": len(old), "poolSize": len(pool_all), "items": items}
    (HERE / "sample-dec17.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    blind = [{k: i[k] for k in ("id", "district", "county", "siteUrl", "language")} for i in items]
    (DATA / "bench" / "blind-input-dec17.json").write_text(json.dumps(blind, indent=1, ensure_ascii=False) + "\n")
    from collections import Counter
    print(len(items), Counter((i["group"], i["language"] == "Spanish") for i in items))
    print("missing site:", [i["id"] for i in items if not i["siteUrl"]])


main()
