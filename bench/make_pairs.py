"""Step 1 of the blind check: every (district, required written language) pair with the crawl's verdict.

Uses pipeline/publish/publish.py read-only (same rules as the published findings: robots honored, 2026-27 / 2025-26,
engine from the real CDE files). Writes ~/Hackathons/_data/fairnotice/bench/pairs.json. Nothing is published or changed.
"""
import json, sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline" / "publish"))
import publish as pub  # noqa: E402

DATA = pub.DATA

# Spoken-language labels CDE uses -> the name the crawler's detector uses for the written language.
# publish.py (Dec 14) does NOT map these, so "Spanish; Castilian" never equals the detected "Spanish" and nearly
# every pair comes out "Not found" / "Can't tell". This blind check maps them here, in its own copy, and reports the bug.
CDE_TO_DETECTED = {
    "Spanish; Castilian": "Spanish",
    "Mandarin Chinese (Putonghua, Guoyu)": "Chinese",
    "Yue Chinese (Cantonese)": "Chinese",
    "Panjabi; Punjabi": "Punjabi",
    "Persian (Farsi)": "Farsi",
    "Hmong; Mong": "Hmong",
    "Khmer, Central Khmer": "Khmer",
}
OUT = DATA / "bench" / "pairs.json"


def main():
    src = pub.crawl_source(DATA / "crawl")
    districts = pub.load_districts(src / "districts.csv")
    raw, notices_file, _ = pub.load_notices(src)
    notices = [pub.clean_notice(r) for r in raw if r["districtCds"] in districts]
    by_d = defaultdict(list)
    for n in notices:
        by_d[n["districtCds"]].append(n)
    raw_dir = DATA / "raw"
    enroll, el, fep = (raw_dir / f for f in ("cdenroll2526.txt", "elsch25.txt", "fepsch25.txt"))
    school_info = pub.engine.school_enrollment(enroll)
    pairs = pub.engine.compute_school_pairs(school_info, pub.engine.language_counts(el, "TOTAL_EL"),
                                            pub.engine.language_counts(fep, "TOTAL"))
    rows = [{**p, "language": CDE_TO_DETECTED.get(p["language"], p["language"]), "el": str(p["el"]), "fep": str(p["fep"])}
            for p in pairs]
    required = pub.required_by_district(rows)
    out = []
    for cds, langs in sorted(required.items()):
        if cds not in districts:
            continue
        for wl in sorted(langs):
            f = pub.make_finding(cds, wl, districts[cds], by_d[cds])
            out.append({"districtCds": cds, "district": districts[cds]["name"], "county": districts[cds]["county"],
                        "siteUrl": districts[cds]["site_url"], "language": wl, "verdict": f["verdict"],
                        "reason": f["reason"], "evidenceUrls": [e["url"] for e in f["evidence"] if e.get("url")]})
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"source": str(notices_file), "pairs": out}, indent=1, ensure_ascii=False))
    from collections import Counter
    c = Counter(p["verdict"] for p in out)
    cn = Counter(p["verdict"] for p in out if p["language"] != "Spanish")
    print(len(out), dict(c), "non-Spanish:", dict(cn))


main()
