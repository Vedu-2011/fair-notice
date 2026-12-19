"""Write docs/HANDBOOK-SEARCH-URLS.csv (every file the search looked at, for every pair) and the numbers table for docs/HANDBOOK-SEARCH.md.

  python pipeline/handbook/write_report.py <handbook-search.json> <report.json> --csv docs/HANDBOOK-SEARCH-URLS.csv --table <table.md>
"""
from __future__ import annotations

import argparse
import csv
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rules import judge, where_found  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
CSV_COLUMNS = ["district_cds", "district_name", "language", "found_where", "judged", "why", "kind", "school_year", "languages_read",
               "opened", "link_text", "found_on_page", "url"]


def names() -> dict:
    return {d["cds"]: d["name"] for d in json.loads((ROOT / "public-data/live/districts.json").read_text())}


def csv_rows(search: dict, district_names: dict):
    for cds14, v in sorted(search.items()):
        for language in v["languages"]:
            seen = set()
            for doc in v["docs"]:
                if doc["url"] in seen:
                    continue
                seen.add(doc["url"])
                status, why = judge(doc, language)
                yield {"district_cds": cds14, "district_name": district_names.get(cds14, ""), "language": language,
                       "found_where": where_found(doc), "judged": status, "why": why, "kind": doc.get("kind") or "",
                       "school_year": doc.get("schoolYear") or "", "languages_read": " ".join(doc.get("languages") or []),
                       "opened": "yes" if doc["fetched"] else "no", "link_text": (doc.get("linkText") or "").replace("\n", " "),
                       "found_on_page": doc.get("sourcePage") or "", "url": doc["url"]}


def table(report: dict, district_names: dict) -> str:
    lines = ["| District | Language | Files looked at | Opened | Counts as the notice | Same language, but not enough |",
             "| --- | --- | ---: | ---: | ---: | ---: |"]
    for key, r in sorted(report.items(), key=lambda kv: (district_names.get(kv[0].split("|")[0], ""), kv[0])):
        cds14, language = key.split("|")
        close = [n for n in r["nearMisses"] if n.get("kind") in ("annual-parent-rights", "handbook")]
        lines.append(f"| {district_names.get(cds14, cds14)} | {language} | {r['listed']} | {r['opened']} | {len(r['counts'])} | {len(close)} |")
    return "\n".join(lines) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("search")
    ap.add_argument("report")
    ap.add_argument("--csv", required=True)
    ap.add_argument("--table", required=True)
    a = ap.parse_args()
    search, report, dn = json.loads(Path(a.search).read_text()), json.loads(Path(a.report).read_text()), names()
    rows = list(csv_rows(search, dn))
    with open(a.csv, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=CSV_COLUMNS)
        w.writeheader()
        w.writerows(rows)
    Path(a.table).write_text(table(report, dn), encoding="utf-8")
    print(f"{len(rows)} rows in the URL list, {len(report)} pairs")


if __name__ == "__main__":
    main()
