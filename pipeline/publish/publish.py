"""Publish step: crawl export + 15% engine output -> public-data/live/*.json (the lead's DataSet).

Two modes, picked automatically:
  FULL         CDE raw files (elsch25.txt, fepsch25.txt, cdenroll2526.txt) are in the raw folder:
               required languages come from the engine and every (district, language) gets a verdict.
  ACCESS-ONLY  raw files missing: districts + notices + PDF checks only. No language needs, no findings,
               manifest says languageData "pending". Nothing is invented.

Run:  python pipeline/publish/publish.py   (then validate with: npx tsx --conditions react-server pipeline/publish/validate-live.ts)
"""

import argparse
import csv
import json
import sys
from collections import Counter, defaultdict
from datetime import date, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / "threshold"))
import threshold as engine  # noqa: E402

DATA = Path.home() / "Hackathons" / "_data" / "fairnotice"
CURRENT_YEARS = ("2026-27", "2025-26")
DISTRICT_YEAR = "2024-25"  # NCES CCD 2024-25 district list (how_found = nces_ccd_2425)
LANGUAGE_YEAR = "2025-26"  # school year the engine reads from the CDE files
ENGLISH = "English"

# Spoken (CDE) -> written. Same idea as writtenLanguage() in lib/schema/common.ts; the site's copy wins
# when the two differ (see docs/RULES.md). Filipino is counted by CDE; notices are written in Tagalog.
WRITTEN = {
    "Mandarin": "Chinese", "Cantonese": "Chinese", "Mandarin (Putonghua)": "Chinese",
    "Chinese (Simplified)": "Chinese", "Chinese (Traditional)": "Chinese",
    "Filipino": "Tagalog", "Filipino (Pilipino or Tagalog)": "Tagalog", "Pilipino": "Tagalog",
}


def written(language):
    return WRITTEN.get(language.strip(), language.strip())


def read_jsonl(path):
    with Path(path).open(encoding="utf-8") as handle:
        return [json.loads(line) for line in handle if line.strip()]


def file_year(path):
    return date.fromtimestamp(Path(path).stat().st_mtime).isoformat()


def cds14(district_code):
    return str(district_code).strip().zfill(7) + "0000000"


def load_districts(path):
    """Crawled districts only (a district that was not crawled has no verdict to publish)."""
    out = {}
    with Path(path).open(encoding="utf-8", newline="") as handle:
        for row in csv.DictReader(handle):
            if row["crawled"] != "yes" or not row["enrollment"].isdigit():
                continue
            out[cds14(row["cds"])] = {
                "name": row["name"], "county": row["county"] or "Unknown", "enrollment": int(row["enrollment"]),
                "site_url": row["site_url"], "site_verified": row["site_verified"] == "yes",
            }
    return out


def load_notices(crawl_dir):
    """Honor robots.txt: use out-honor/ if it exists, else null the PDF checks of robotsOverride rows."""
    honored = Path(crawl_dir) / "out-honor" / "notices.jsonl"
    if honored.is_file():
        return read_jsonl(honored), str(honored), 0
    rows = read_jsonl(Path(crawl_dir) / "notices.jsonl")
    extra = Path(crawl_dir) / "notices.extra.jsonl"
    overridden = {x["id"] for x in read_jsonl(extra) if x.get("robotsOverride")} if extra.is_file() else set()
    nulled = 0
    for row in rows:
        if row["id"] in overridden and row.get("pdf") is not None:
            row["pdf"] = None
            nulled += 1
    return rows, str(Path(crawl_dir) / "notices.jsonl"), nulled


def clean_notice(row):
    pdf = row.get("pdf") if row["format"] == "pdf" else None
    if pdf:
        pdf = {k: pdf[k] for k in ("tagged", "hasText", "langSet", "titleSet", "pages") if k in pdf}
        if not pdf.get("pages"):
            pdf = None
        elif row["pdf"].get("verapdf"):
            v = row["pdf"]["verapdf"]
            pdf["verapdf"] = {"profile": v["profile"], "passed": v["passed"], "failedRules": v["failedRules"]}
    return {
        "id": row["id"], "districtCds": row["districtCds"], "kind": row["kind"],
        "languageClaimed": row.get("languageClaimed") or None,
        "languageDetected": row.get("languageDetected") or None,
        "schoolYear": row.get("schoolYear") or None, "url": row["url"], "format": row["format"],
        "foundVia": row["foundVia"], "checkedAt": row["checkedAt"], "pdf": pdf,
    }


def notice_language(n):
    return n["languageDetected"] or n["languageClaimed"]


def required_by_district(pairs):
    """{district cds: {CDE language label: [school pairs]}}"""
    out = defaultdict(lambda: defaultdict(list))
    for p in pairs:
        if p["count_unknown"] == "" or p["el"] == "" or p["fep"] == "":
            continue
        out[cds14(p["cds_code"][:7])][p["language"]].append(p)
    return out


def make_finding(cds, language, district, notices):
    current_annual = [n for n in notices if n["kind"] == "annual-parent-rights" and n["schoolYear"] in CURRENT_YEARS]
    match = [n for n in current_annual if notice_language(n) and written(notice_language(n)) == written(language)]
    if match:
        keep = sorted(match, key=lambda n: (n["schoolYear"] != CURRENT_YEARS[0], n["id"]))[:3]
        return {"districtCds": cds, "language": language, "verdict": "Found",
                "reason": f"A {written(language)} copy of the annual parent rights notice is posted.",
                "evidence": [{"kind": "notice", "noticeId": n["id"], "url": n["url"],
                              "text": f"{written(language)} notice, school year {n['schoolYear']}"} for n in keep]}
    older = [n for n in notices if n["kind"] == "annual-parent-rights" and notice_language(n)
             and written(notice_language(n)) == written(language)]
    has_english = any(notice_language(n) == ENGLISH for n in current_annual)
    if older or not has_english or not district["site_verified"]:
        why = ("A copy in this language was found, but not for the current school year." if older else
               "My crawler did not find a current notice in any language, so it cannot say about this one.")
        return {"districtCds": cds, "language": language, "verdict": "Can't tell", "reason": why,
                "evidence": [{"kind": "note", "text": why}]}
    return {"districtCds": cds, "language": language, "verdict": "Not found online",
            "reason": f"A current English notice was found on the district site, but none in {written(language)}.",
            "evidence": [{"kind": "page-checked", "url": district["site_url"],
                          "text": "District website checked by the crawler."}]}


def build(crawl_dir, raw_dir, out_dir, now=None):
    crawl_dir, raw_dir, out_dir = Path(crawl_dir), Path(raw_dir), Path(out_dir)
    districts = load_districts(crawl_dir / "districts.csv")
    raw_notices, notices_file, nulled = load_notices(crawl_dir)
    notices = [clean_notice(r) for r in raw_notices if r["districtCds"] in districts]
    by_district = defaultdict(list)
    for n in notices:
        by_district[n["districtCds"]].append(n)

    enroll, el, fep = (raw_dir / f for f in ("cdenroll2526.txt", "elsch25.txt", "fepsch25.txt"))
    full = all(p.is_file() for p in (enroll, el, fep))
    schools, needs, findings, sources = [], [], [], []
    dist_file = crawl_dir / "districts.csv"
    sources.append({"name": "NCES district list + crawl districts table", "file": f"{dist_file.name} ({file_year(dist_file)})", "year": DISTRICT_YEAR})
    sources.append({"name": "Fair Notice crawl: notices", "file": f"{Path(notices_file).name} ({file_year(notices_file)})", "year": CURRENT_YEARS[1]})
    skipped_unknown = 0
    if full:
        school_info = engine.school_enrollment(enroll)
        pairs = engine.compute_school_pairs(school_info, engine.language_counts(el, "TOTAL_EL"),
                                            engine.language_counts(fep, "TOTAL"))
        skipped_unknown = sum(1 for p in pairs if p["count_unknown"])
        engine_rows = [{**p, "el": str(p["el"]), "fep": str(p["fep"])} for p in pairs]
        required = required_by_district(engine_rows)
        for p in engine_rows:
            if p["count_unknown"]:
                continue
            d = cds14(p["cds_code"][:7])
            if d not in districts:
                continue
            if not any(s["cds"] == p["cds_code"] for s in schools):
                schools.append({"cds": p["cds_code"], "districtCds": d, "name": p["school"], "enrollment": p["enrollment"],
                                "source": {"file": "cdenroll2526.txt", "year": LANGUAGE_YEAR}})
            needs.append({"level": "school", "cds": p["cds_code"], "districtCds": d, "language": p["language"],
                          "el": int(p["el"]), "fep": int(p["fep"]), "enrollment": p["enrollment"],
                          "percent": round(float(p["percent"]), 2), "meetsThreshold": True,
                          "source": {"file": "elsch25.txt + fepsch25.txt", "year": LANGUAGE_YEAR}})
        for cds, langs in required.items():
            if cds not in districts:
                continue
            for language in sorted(langs):
                findings.append(make_finding(cds, language, districts[cds], by_district[cds]))
        for name, f in (("CDE enrollment (Census Day)", enroll), ("CDE English learners by school", el), ("CDE FEP students by school", fep)):
            sources.append({"name": name, "file": f"{f.name} ({file_year(f)})", "year": LANGUAGE_YEAR})
    dist_rows = [{"cds": c, "name": d["name"], "county": d["county"], "enrollment": d["enrollment"],
                  "source": {"file": "NCES CCD district list via crawl districts.csv", "year": DISTRICT_YEAR}}
                 for c, d in sorted(districts.items())]

    stamps = sorted(n["checkedAt"] for n in notices)
    now = now or datetime.now().astimezone().isoformat(timespec="seconds")
    manifest = {
        "version": 1, "set": "live", "madeUp": False, "publishedAt": now,
        "languageDataYear": LANGUAGE_YEAR if full else DISTRICT_YEAR,
        "checkedFrom": stamps[0], "checkedTo": stamps[-1], "sources": sources,
        "mode": "FULL" if full else "ACCESS-ONLY",
        "languageData": "ready" if full else "pending",
        "summary": summarize(districts, notices, findings, needs, full, sources, nulled, skipped_unknown),
    }
    if not full:
        manifest["note"] = ("languageDataYear is the year of the district list, not language counts: "
                            "the CDE files are not downloaded yet, so no language needs or findings are published.")
    files = {"manifest": manifest, "districts": dist_rows, "schools": schools, "language-needs": needs,
             "notices": notices, "findings": findings}
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, body in files.items():
        (out_dir / f"{name}.json").write_text(json.dumps(body, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return manifest


def pct(a, b):
    return round(100 * a / b, 1) if b else None


def summarize(districts, notices, findings, needs, full, sources, nulled, skipped_unknown):
    src = {s["name"]: s["file"] for s in sources}
    crawl, notes = src["NCES district list + crawl districts table"], src["Fair Notice crawl: notices"]
    pdfs = [n["pdf"] for n in notices if n["pdf"]]
    current_districts = {n["districtCds"] for n in notices
                         if n["kind"] == "annual-parent-rights" and n["schoolYear"] in CURRENT_YEARS}
    s = {
        "districtsCrawled": {"value": len(districts), "source": crawl},
        "districtsWithCurrentNotice": {"value": len(current_districts), "source": notes},
        "pdfsChecked": {"value": len(pdfs), "source": notes},
        "pdfsTagged": {"value": sum(p["tagged"] for p in pdfs), "source": notes},
        "pdfsTaggedPercent": {"value": pct(sum(p["tagged"] for p in pdfs), len(pdfs)), "source": notes},
        "pdfUaPass": {"value": sum(1 for p in pdfs if p.get("verapdf", {}).get("passed")), "source": notes},
        "pdfUaChecked": {"value": sum(1 for p in pdfs if p.get("verapdf")), "source": notes},
        "pdfChecksDroppedForRobots": {"value": nulled, "source": notes},
    }
    if full:
        verdicts = Counter(f["verdict"] for f in findings)
        by_lang = defaultdict(Counter)
        for f in findings:
            by_lang[written(f["language"])][f["verdict"]] += 1
        non_es = [f for f in findings if written(f["language"]) != "Spanish"]
        es = [f for f in findings if written(f["language"]) == "Spanish"]
        rate = lambda fs: pct(sum(1 for f in fs if f["verdict"] == "Found"), len(fs))  # noqa: E731
        cde = "elsch25.txt + fepsch25.txt + cdenroll2526.txt"
        s.update({
            "pairsRequired": {"value": len(findings), "source": cde},
            "found": {"value": verdicts["Found"], "source": notes},
            "notFoundOnline": {"value": verdicts["Not found online"], "source": notes},
            "cantTell": {"value": verdicts["Can't tell"], "source": notes},
            "byLanguage": {"value": {k: dict(v) for k, v in sorted(by_lang.items())}, "source": notes},
            "foundRateNonSpanishPercent": {"value": rate(non_es), "source": notes},
            "foundRateSpanishPercent": {"value": rate(es), "source": notes},
            "schoolLanguageRowsWithSuppressedCounts": {"value": skipped_unknown, "source": cde},
        })
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--crawl", default=str(DATA / "crawl"))
    ap.add_argument("--raw", default=str(DATA / "raw"))
    ap.add_argument("--out", default=str(ROOT / "public-data" / "live"))
    a = ap.parse_args()
    m = build(a.crawl, a.raw, a.out)
    print(f"{m['mode']}: {len(m['summary'])} summary numbers written to {a.out}")


if __name__ == "__main__":
    main()
