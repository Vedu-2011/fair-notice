"""Turn handbook-search.json into (1) a per-pair table for docs/HANDBOOK-SEARCH.md and (2) Notice rows for the pairs that flip.

  python pipeline/handbook/apply.py <handbook-search.json> --notices-out <crawl out dir>/notices.handbook.jsonl --report <report.json>

Only files that pass rules.judge() == "counts" become notices. publish.py reads notices.handbook.jsonl next to notices.jsonl.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rules import _link_names, judge, where_found  # noqa: E402

PST = timezone(timedelta(hours=-8))


def notice_row(cds14: str, language: str, doc: dict) -> dict:
    via = "school-page" if doc["where"] == "school" else ("web-search" if doc["sourcePage"] == "(search lead)" else "district-page")
    return {
        "id": hashlib.sha1(f"hb|{cds14}|{language}|{doc['url']}".encode()).hexdigest()[:16],
        "districtCds": cds14, "kind": doc["kind"], "languageClaimed": language, "languageDetected": language,
        "schoolYear": doc["schoolYear"], "url": doc["url"], "format": "pdf" if doc["format"] == "pdf" else "html",
        "foundVia": via, "checkedAt": datetime.now(PST).isoformat(timespec="seconds"), "pdf": None,
        "containsNotice": doc.get("containsNotice"),
    }


# Only a link that reads like the notice or a parent handbook can stand in for it. A glossary, a SARC, a fee letter or a poster cannot.
NOTICE_LIKE = re.compile(r"annual|notific|notice|aviso|handbook|manual|parent.{0,3}student|student.{0,3}parent|padres|derechos de los", re.I)
NOT_NOTICE = re.compile(r"know your rights|homeless|brochure|glossary|board policy|policy manual|asthma|AB ?104|SARC|LCFF|williams|complaint|fee|calendar|menu|safeguard", re.I)


def unopened_items(search: dict) -> dict:
    """Files whose link names a required language but that this search could not open (private, 401/403, robots). publish.py reads them
    from health.handbook.json so such a pair says "Can't tell" instead of "Not found online"."""
    out = {}
    for cds14, v in search.items():
        items = []
        for language in v["languages"]:
            for doc in v["docs"]:
                text = doc.get("linkText") or ""
                if doc["fetched"] or not _link_names(doc, language) or not NOTICE_LIKE.search(text) or NOT_NOTICE.search(text):
                    continue
                items.append({"linkText": doc.get("linkText") or "", "url": doc["url"], "languages": [language],
                              "years": [doc["schoolYear"]] if doc.get("schoolYear") else [],
                              "why": "robots.txt" if doc.get("robotsBlocked") else (doc.get("reason") or "not opened")})
        if items:
            out[cds14[:7]] = {"unopened": list({i["url"] + i["languages"][0]: i for i in items}.values())}
    return out


def run(search: dict):
    report, rows = {}, []
    for cds14, v in search.items():
        for language in v["languages"]:
            seen, counts, near = set(), [], []
            for doc in v["docs"]:
                if doc["url"] in seen:
                    continue
                seen.add(doc["url"])
                status, why = judge(doc, language)
                item = {"url": doc["url"], "where": where_found(doc), "kind": doc.get("kind"), "schoolYear": doc.get("schoolYear"), "why": why,
                        "linkText": doc.get("linkText")}
                if status == "counts":
                    counts.append(item); rows.append(notice_row(cds14, language, doc))
                elif status == "near-miss":
                    near.append(item)
            report[f"{cds14}|{language}"] = {"opened": len({d["url"] for d in v["docs"] if d["fetched"]}), "listed": len(seen), "counts": counts, "nearMisses": near,
                                           "units": v["units"]}
    return report, rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("search")
    ap.add_argument("--notices-out")
    ap.add_argument("--report", required=True)
    ap.add_argument("--health-out")
    a = ap.parse_args()
    report, rows = run(json.loads(Path(a.search).read_text()))
    Path(a.report).write_text(json.dumps(report, indent=1, ensure_ascii=False))
    if a.notices_out:
        Path(a.notices_out).write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows))
    if a.health_out:
        Path(a.health_out).write_text(json.dumps(unopened_items(json.loads(Path(a.search).read_text())), indent=1, ensure_ascii=False))
    flips = sum(1 for r in report.values() if r["counts"])
    print(f"{len(report)} pairs, {flips} flip, {len(rows)} notice rows")


if __name__ == "__main__":
    main()
