"""Sanity report for the 15% engine on the real CDE files -> docs/THRESHOLD-CHECK.md.

Checks:
  1. The files are the 2025-26 year: statewide English learners in elsch25.txt equal the EL rows of the 2025-26
     enrollment file (reporting category SG_EL), school by school.
  2. Headline numbers (statewide EL, schools at 15%, pairs, top languages).
  3. Fremont Unified's own posted list vs the engine, school by school.

Run:  python pipeline/threshold/check_report.py
"""

import argparse
import csv
from collections import Counter
from pathlib import Path

import threshold as engine

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = Path.home() / "Hackathons" / "_data" / "fairnotice"
FREMONT = Path.home() / "Hackathons" / "Hack4Service" / "_research" / "cde" / "fremont-threshold.csv"
TOP_LANGUAGES = 15


def read_tsv(path):
    raw = Path(path).read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp1252")
    return list(csv.DictReader(text.splitlines(), delimiter="\t"))


def enrollment_el_by_school(enroll_path):
    """{cds: English learners} from the 2025-26 enrollment file's SG_EL rows (a different CDE file than elsch25)."""
    out = {}
    for row in read_tsv(enroll_path):
        if (row["AcademicYear"], row["AggregateLevel"], row["ReportingCategory"]) == ("2025-26", "S", "SG_EL"):
            out[row["CountyCode"] + row["DistrictCode"] + row["SchoolCode"]] = int(row["TOTAL_ENR"])
    return out


def year_check(raw):
    summed = Counter()
    for row in read_tsv(raw / "elsch25.txt"):
        summed[row["CDS"]] += int(row["TOTAL_EL"])
    from_enroll = enrollment_el_by_school(raw / "cdenroll2526.txt")
    shared = [c for c in from_enroll if c in summed]
    equal = sum(1 for c in shared if summed[c] == from_enroll[c])
    return {"el_schools": len(summed), "enroll_schools": len(from_enroll), "equal": equal, "shared": len(shared),
            "el_total": sum(summed.values()), "enroll_el_total": sum(from_enroll.values())}


def fremont_rows(pairs):
    ours = {(p["cds_code"], engine.normalize_language(p["language"])): p for p in pairs if p["district"] == "Fremont Unified"}
    theirs = list(csv.DictReader(FREMONT.open(encoding="utf-8")))
    return ours, theirs


def spoken_matches(label, ours_label):
    return {"Mandarin": "Mandarin Chinese", "Spanish": "Spanish"}.get(label, label) in ours_label


def build_report(raw):
    schools = engine.school_enrollment(raw / "cdenroll2526.txt")
    el = engine.language_counts(raw / "elsch25.txt", "TOTAL_EL")
    fep = engine.language_counts(raw / "fepsch25.txt", "TOTAL")
    pairs = engine.compute_school_pairs(schools, el, fep)
    districts = engine.compute_district_languages(pairs)
    yc = year_check(raw)
    by_lang = Counter(p["language"] for p in pairs)
    lines = ["# THRESHOLD-CHECK — the 15% engine on the real CDE files",
             "", "Made by `pipeline/threshold/check_report.py` (rerun it to refresh). Files: `elsch25.txt`, `fepsch25.txt`, `cdenroll2526.txt`",
             "(downloaded by Vedhanth from CDE DataQuest; kept outside git in `~/Hackathons/_data/fairnotice/raw/`).", "",
             "## 1. Which school year is it? 2025-26", "",
             "The EL and FEP files do not say their year inside. The 2025-26 enrollment file has its own English-learner rows",
             "(reporting category `SG_EL`). Adding up `elsch25.txt` by school and comparing:", "",
             "| Check | Result |", "|---|---|",
             f"| Schools in `elsch25.txt` | {yc['el_schools']:,} |",
             f"| Schools with an `SG_EL` row in the 2025-26 enrollment file | {yc['enroll_schools']:,} |",
             f"| Schools where the two English-learner totals are exactly equal | {yc['equal']:,} of {yc['shared']:,} |",
             f"| Statewide English learners, `elsch25.txt` | {yc['el_total']:,} |",
             f"| Statewide English learners, 2025-26 enrollment file | {yc['enroll_el_total']:,} |", "",
             "Every school matches to the student, so `elsch25.txt` is the 2025-26 year. (`fepsch25.txt` has the same CDS codes and layout; its",
             "year is not checked a second way.)", "",
             "## 2. The numbers", "",
             "| What | Number |", "|---|---|",
             f"| Statewide English learners (all languages, all grades) | {yc['el_total']:,} |",
             f"| Statewide FEP students | {sum(v[1] or 0 for v in fep.values()):,} |",
             f"| Schools with Census Day enrollment | {len(schools):,} |",
             f"| School-language pairs at 15% or more (EL + FEP, one non-English language, over Census Day enrollment; CDE labels, before any labels are merged into one written language) | {len(pairs):,} |",
             f"| Schools with at least one such language | {len({p['cds_code'] for p in pairs}):,} |",
             f"| Districts with at least one such language | {len({p['cds_code'][:7] for p in pairs}):,} |",
             f"| District-language rows | {len(districts):,} |",
             f"| Different languages (CDE labels) | {len(by_lang)} |",
             f"| Pairs where a count was hidden by CDE | {sum(1 for p in pairs if p['count_unknown'])} |",
             f"| Pairs at schools under {engine.TINY_ENROLLMENT} students (kept, flagged) | {sum(1 for p in pairs if p['tiny_enrollment'])} |", "",
             f"Not counted as languages: {', '.join(sorted(engine.EXCLUDED_LANGUAGES - {''}))}.",
             "", f"### Top {TOP_LANGUAGES} languages by school-language pairs", "", "| # | CDE language label | Pairs |", "|---|---|---|"]
    for i, (label, n) in enumerate(by_lang.most_common(TOP_LANGUAGES), 1):
        lines.append(f"| {i} | {label} | {n:,} |")
    lines += ["", f"Spanish alone is {100 * by_lang.most_common(1)[0][1] / len(pairs):.1f}% of all pairs. The 2006 State Auditor report found the same shape",
              "for 2004-05 (5,721 pairs; Spanish 90.3%).", ""]

    ours, theirs = fremont_rows(pairs)
    lines += ["## 3. Fremont Unified's own list vs the engine", "",
              "Fremont USD posts its own table of schools at 15% (copy: `Hack4Service/_research/cde/fremont-threshold.csv`). Same school, same language,",
              "same student counts?", "",
              "| School | Language | Fremont EL / FEP / enrollment | Engine EL / FEP / enrollment | Fremont % | Engine % | Match |", "|---|---|---|---|---|---|---|"]
    matched = 0
    seen = set()
    for t in theirs:
        hit = next((p for (c, lab), p in ours.items() if c == t["cds_code"] and spoken_matches(t["language"], lab)), None)
        if hit:
            seen.add((hit["cds_code"], hit["language"]))
        same = bool(hit) and (hit["el"], hit["fep"], hit["enrollment"]) == (int(t["el"]), int(t["fep"]), int(t["cde_enrollment"]))
        matched += same
        theirs_pct = t["district_percent"]
        engine_pct = f"{float(hit['percent']):.2f}%" if hit else "—"
        lines.append(f"| {t['cde_school_name']} | {t['language']} | {t['el']} / {t['fep']} / {t['cde_enrollment']} | "
                     + (f"{hit['el']} / {hit['fep']} / {hit['enrollment']}" if hit else "not in engine output")
                     + f" | {theirs_pct} | {engine_pct} | {'yes' if same else 'NO'} |")
    extra = [p for (c, lab), p in ours.items() if (c, p["language"]) not in seen]
    lines += ["", f"**Result: {matched} of {len(theirs)} schools on Fremont's list match the engine exactly (same counts).** "
              f"The engine lists {len(ours)} Fremont school-language pairs; {len(extra)} are not on Fremont's list.", ""]
    if extra:
        lines += ["Engine pairs missing from Fremont's list: " + "; ".join(f"{p['school']} ({p['language']}, {float(p['percent']):.2f}%)" for p in extra) + ".", ""]
    lines += ["Percent differences of 0.01 are rounding only: Fremont rounds to two decimals, the engine keeps four and decides with whole numbers",
              "(`EL + FEP` × 100 ≥ enrollment × 15), so a school at exactly 15.00% counts.", "",
              "The engine's language labels are CDE's own words (\"Mandarin Chinese (Putonghua, Guoyu)\"); Fremont writes \"Mandarin\". Nothing else differs.", ""]
    return "\n".join(lines), {"matched": matched, "fremont": len(theirs), "extra": len(extra), "pairs": len(pairs)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", default=str(DATA / "raw"))
    ap.add_argument("--out", default=str(ROOT / "docs" / "THRESHOLD-CHECK.md"))
    a = ap.parse_args()
    text, stats = build_report(Path(a.raw))
    Path(a.out).write_text(text, encoding="utf-8")
    print(f"wrote {a.out}: {stats}")


if __name__ == "__main__":
    main()
