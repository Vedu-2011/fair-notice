"""EC 48985 15% engine: which schools/districts must translate notices, from CDE files.

CDE counts English learners (EL) + fluent-English-proficient (FEP) students of one
language divided by the school's Census Day enrollment. A school qualifies at >= 15%.
Exact integer math is used (n*100 >= enrollment*15) so 15.00% always counts.
"""

import argparse
import csv
import re
from collections import defaultdict
from pathlib import Path
from unicodedata import normalize

THRESHOLD_PCT = 15
TINY_ENROLLMENT = 50  # schools below this stay in the output but are flagged
EXCLUDED_LANGUAGES = {
    "", "english", "total", "all languages", "other", "all other",
    "unknown", "all other languages", "other non-english languages",
    # CDE catch-all buckets that are not one language (EC 48985 says "a single primary language").
    "uncoded languages (other non-english languages)", "undetermined", "multiple languages",
}
ENROLL_FIELDS = (
    "ACADEMICYEAR", "AGGREGATELEVEL", "REPORTINGCATEGORY", "COUNTYCODE",
    "DISTRICTCODE", "SCHOOLCODE", "SCHOOLNAME", "DISTRICTNAME", "TOTAL_ENR",
)
SCHOOL_COLUMNS = ("school", "district", "cds_code", "lc", "language", "el", "fep",
                  "enrollment", "percent", "count_unknown", "charter", "tiny_enrollment")


def records(path, required):
    raw = Path(path).read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp1252")
    rows = csv.DictReader(text.splitlines(), delimiter="\t")
    rows.fieldnames = [name.strip().upper() for name in rows.fieldnames or []]
    if missing := set(required) - set(rows.fieldnames):
        raise ValueError(f"{Path(path).name}: missing columns {sorted(missing)}")
    return rows


def normalize_language(label):
    """Clean spacing/Unicode but keep CDE's own wording (e.g. 'Mandarin (Putonghua)')."""
    return re.sub(r"\s+", " ", normalize("NFKC", label)).strip()


def school_enrollment(path):
    """{cds: (school, district, enrollment, is_charter)} for 2025-26 school-level rows."""
    schools = {}
    for row in records(path, ENROLL_FIELDS):
        if (row["ACADEMICYEAR"], row["AGGREGATELEVEL"], row["REPORTINGCATEGORY"]) != (
            "2025-26", "S", "TA",
        ):
            continue
        code = "".join(row[f] for f in ("COUNTYCODE", "DISTRICTCODE", "SCHOOLCODE"))
        if len(code) != 14 or not code.isdigit() or code[-7:] in {"0000000", "0000001"}:
            continue
        if code in schools:
            raise ValueError(f"Duplicate CDE school enrollment: {code}")
        total = row["TOTAL_ENR"].strip()
        if total.isdigit() and int(total) > 0:
            charter = row.get("CHARTER", "").strip().upper() in {"Y", "YES"}
            schools[code] = (row["SCHOOLNAME"].strip(), row["DISTRICTNAME"].strip(),
                             int(total), charter)
    return schools


def language_counts(path, total_field):
    """{(cds, lc): (label, count_or_None)}. None = suppressed/unknown count."""
    counts = {}
    for row in records(path, ("CDS", "LC", "LANGUAGE", total_field)):
        code, lc = row["CDS"].strip(), row["LC"].strip()
        label = normalize_language(row["LANGUAGE"])
        if not lc or label.casefold() in EXCLUDED_LANGUAGES:
            continue
        key = (code, lc)
        if key in counts:
            raise ValueError(f"{Path(path).name}: duplicate school-language key {key}")
        value = row[total_field].strip()
        counts[key] = (label, int(value) if value.isdigit() else None)
    return counts


def compute_school_pairs(schools, el, fep):
    """Every school-language pair at or above 15%. Missing FEP/EL row counts as 0."""
    out = []
    for code, lc in sorted(el.keys() | fep.keys()):
        if code not in schools:
            continue
        label_el, el_n = el.get((code, lc), ("", 0))
        label_fep, fep_n = fep.get((code, lc), ("", 0))
        school, district, enrollment, charter = schools[code]
        numerator = (el_n or 0) + (fep_n or 0)
        if numerator > enrollment:
            raise ValueError(f"EL + FEP exceeds Census Day enrollment: {(code, lc)}")
        if numerator * 100 < enrollment * THRESHOLD_PCT:
            continue
        out.append({
            "school": school, "district": district, "cds_code": code, "lc": lc,
            "language": label_el or label_fep,
            "el": "" if el_n is None else el_n, "fep": "" if fep_n is None else fep_n,
            "enrollment": enrollment,
            "percent": f"{100 * numerator / enrollment:.4f}",
            "count_unknown": el_n is None or fep_n is None,
            "charter": charter, "tiny_enrollment": enrollment < TINY_ENROLLMENT,
        })
    return out


def compute_district_languages(pairs):
    """One row per (district, language): schools that cross 15% and their percents.

    Grouped by the 7-digit county+district code, not the name: CDE has different districts with one name
    (Washington Unified, Jefferson Elementary, ...), and the name alone would merge them.
    """
    groups = defaultdict(list)
    for p in pairs:
        if len(p["cds_code"]) != 14 or not p["cds_code"].isdigit():
            raise ValueError(f"Bad CDS code {p['cds_code']!r}: expected 14 digits")
        groups[(p["cds_code"][:7], p["lc"], p["language"])].append(p)
    rows = []
    for (district_code, lc, language), items in sorted(groups.items()):
        items = sorted(items, key=lambda p: -float(p["percent"]))
        rows.append({
            "district": items[0]["district"], "district_cds": district_code + "0000000", "lc": lc, "language": language,
            "school_count": len(items),
            "schools": "; ".join(f"{p['school']} ({float(p['percent']):.2f}%)" for p in items),
        })
    return rows


def write_csv(path, columns, rows):
    with Path(path).open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=columns, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def run(enroll, el_file, fep_file, out_dir):
    schools = school_enrollment(enroll)
    pairs = compute_school_pairs(schools, language_counts(el_file, "TOTAL_EL"),
                                 language_counts(fep_file, "TOTAL"))
    if not pairs:
        raise ValueError("No qualifying rows. Check the CDE inputs.")
    districts = compute_district_languages(pairs)
    out_dir = Path(out_dir)
    write_csv(out_dir / "schools-15pct.csv", SCHOOL_COLUMNS, pairs)
    write_csv(out_dir / "districts-languages.csv",
              ("district", "lc", "language", "school_count", "schools", "district_cds"), districts)
    return pairs, districts


def main():
    here = Path(__file__).resolve().parent
    raw = here.parent / "raw"
    ap = argparse.ArgumentParser()
    ap.add_argument("--enroll", default=str(raw / "cdenroll2526.txt"))
    ap.add_argument("--el", default=str(raw / "elsch25.txt"))
    ap.add_argument("--fep", default=str(raw / "fepsch25.txt"))
    ap.add_argument("--out", default=str(here))
    a = ap.parse_args()
    missing = [p for p in (a.enroll, a.el, a.fep) if not Path(p).is_file()]
    if missing:
        raise SystemExit("Missing CDE files: " + ", ".join(missing))
    pairs, districts = run(a.enroll, a.el, a.fep, a.out)
    print(f"{len(pairs):,} school-language pairs; {len(districts):,} district-language rows")


if __name__ == "__main__":
    main()
