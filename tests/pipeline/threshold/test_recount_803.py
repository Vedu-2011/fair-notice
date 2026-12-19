"""Rebuild the published 803 district-language pairs from the raw CDE files with code that shares nothing with the engine.

Independent on purpose:
  - parses the three raw files with csv.reader and column positions (the engine uses DictReader),
  - drops "not a language" rows by CDE language CODE (mis / und / mul / eng), the engine drops them by label,
  - decides 15% with Fraction, the engine uses integer cross-multiplication,
  - folds spoken languages into written ones with the table read out of lib/schema/common.ts (the site's own copy).
It then has to match public-data/live (manifest, language-needs, findings, districts) and the engine run on the same files.
Skipped on a machine without the raw files in ~/Hackathons/_data/fairnotice/raw.
"""
import csv
import json
import re
import sys
from collections import defaultdict
from fractions import Fraction
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[3]
RAW = Path.home() / "Hackathons" / "_data" / "fairnotice" / "raw"
LIVE = ROOT / "public-data" / "live"
FILES = ("cdenroll2526.txt", "elsch25.txt", "fepsch25.txt")
NOT_A_LANGUAGE_CODES = {"mis", "und", "mul", "eng", ""}

pytestmark = pytest.mark.skipif(not all((RAW / f).is_file() for f in FILES), reason="CDE raw files are not on this machine")


def read_rows(path):
    raw = path.read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp1252")
    rows = list(csv.reader(text.splitlines(), delimiter="\t"))
    head = [h.strip().upper() for h in rows[0]]
    return {h: i for i, h in enumerate(head)}, rows[1:]


def cds14(district_code):
    return str(district_code).zfill(7) + "0000000"


@pytest.fixture(scope="module")
def written_map():
    ts = (ROOT / "lib" / "schema" / "common.ts").read_text(encoding="utf-8")
    body = ts[ts.index("const WRITTEN_LANGUAGE"):]
    body = body[:body.index("};")]
    return {(a or b): c for a, b, c in re.findall(r'^\s*(?:"([^"]+)"|([A-Za-z]+)):\s*"([^"]+)",', body, flags=re.M)}


@pytest.fixture(scope="module")
def recount(written_map):
    ix, rows = read_rows(RAW / "cdenroll2526.txt")
    enrollment = {}
    for r in rows:
        if len(r) < len(ix) or (r[ix["ACADEMICYEAR"]], r[ix["AGGREGATELEVEL"]], r[ix["REPORTINGCATEGORY"]]) != ("2025-26", "S", "TA"):
            continue
        code = r[ix["COUNTYCODE"]] + r[ix["DISTRICTCODE"]] + r[ix["SCHOOLCODE"]]
        total = r[ix["TOTAL_ENR"]].strip()
        if len(code) == 14 and code.isdigit() and code[7:] not in ("0000000", "0000001") and total.isdigit() and int(total) > 0:
            assert code not in enrollment, f"duplicate enrollment row {code}"
            enrollment[code] = int(total)

    counts = defaultdict(lambda: {"el": 0, "fep": 0, "label": {}})
    for fname, col, key in (("elsch25.txt", "TOTAL_EL", "el"), ("fepsch25.txt", "TOTAL", "fep")):
        ix2, rows2 = read_rows(RAW / fname)
        for r in rows2:
            if r[ix2["LC"]].strip().lower() in NOT_A_LANGUAGE_CODES:
                continue
            cell = counts[(r[ix2["CDS"]].strip(), r[ix2["LC"]].strip())]
            cell[key] += int(r[ix2[col]])  # raw files hold digits only; a "*" would raise here and flag the change
            cell["label"].setdefault(key, re.sub(r"\s+", " ", r[ix2["LANGUAGE"]]).strip())

    school_pairs = {}  # (cds, lc) -> (label, el, fep, enrollment)
    for (code, lc), c in counts.items():
        if code not in enrollment:
            continue
        total = c["el"] + c["fep"]
        assert total <= enrollment[code]
        if Fraction(total, enrollment[code]) >= Fraction(15, 100):
            school_pairs[(code, lc)] = (c["label"].get("el") or c["label"]["fep"], c["el"], c["fep"], enrollment[code])

    folded = defaultdict(lambda: [0, 0, 0])  # (school cds, written language) -> el, fep, enrollment
    for (code, _lc), (label, el, fep, enr) in school_pairs.items():
        key = (code, written_map.get(label.strip(), label.strip()))
        folded[key][0] += el
        folded[key][1] += fep
        folded[key][2] = enr
    return {"enrollment": enrollment, "school_pairs": school_pairs, "folded": dict(folded)}


@pytest.fixture(scope="module")
def live():
    load = lambda n: json.loads((LIVE / f"{n}.json").read_text(encoding="utf-8"))  # noqa: E731
    return {n: load(n) for n in ("manifest", "language-needs", "findings", "districts", "schools")}


@pytest.fixture(scope="module")
def crawled(live):
    return {d["cds"] for d in live["districts"]}


def test_school_language_pairs_equal_the_published_rows(recount, live, crawled):
    mine = {(c, lang): (el, fep, enr) for (c, lang), (el, fep, enr) in recount["folded"].items() if cds14(c[:7]) in crawled}
    published = {(n["cds"], n["language"]): (n["el"], n["fep"], n["enrollment"]) for n in live["language-needs"]}
    assert len(published) == len(live["language-needs"]), "a school-language row is published twice"
    assert set(mine) == set(published)
    assert mine == published


def test_published_percent_matches_exact_math(recount, live):
    for n in live["language-needs"]:
        el, fep, enr = recount["folded"][(n["cds"], n["language"])]
        # Published percent is rounded twice (engine's 4-decimal string, then publish.py's round(.., 2)), so a few rows
        # sit 0.01 above the true value (45.824964 shows as 45.83). Display only: the 15% decision uses exact math below.
        assert abs(n["percent"] - 100 * (el + fep) / enr) <= 0.0101, n
        assert n["meetsThreshold"] is True and Fraction(el + fep, enr) >= Fraction(15, 100)


def test_803_district_language_pairs_rebuilt_from_raw_files(recount, live, crawled):
    pairs = {(cds14(c[:7]), lang) for (c, lang) in recount["folded"] if cds14(c[:7]) in crawled}
    assert len(pairs) == 803
    assert len(pairs) == live["manifest"]["summary"]["pairsRequired"]
    assert pairs == {(f["districtCds"], f["language"]) for f in live["findings"]}
    assert len(live["findings"]) == 803


def test_districts_that_owe_a_language_equal_the_readme_number(recount, live, crawled):
    owing = {cds14(c[:7]) for (c, _lang) in recount["folded"] if cds14(c[:7]) in crawled}
    assert len(owing) == 692


def test_pairs_in_districts_the_crawl_did_not_reach_are_counted_not_hidden(recount, live, crawled):
    outside = {(cds14(c[:7]), lang) for (c, lang) in recount["folded"] if cds14(c[:7]) not in crawled}
    summary = live["manifest"]["summary"]
    if "schoolPairsInUncrawledDistricts" in summary:
        n_schools = sum(1 for (c, _l) in recount["folded"] if cds14(c[:7]) not in crawled)
        assert summary["schoolPairsInUncrawledDistricts"] == n_schools
        assert summary["districtsNotCrawled"] == len({d for d, _ in outside})


def test_statewide_school_pair_total(recount, live):
    summary = live["manifest"]["summary"]
    if "schoolPairsStatewide" in summary:
        assert summary["schoolPairsStatewide"] == len(recount["folded"])


def test_every_published_school_language_row_is_a_school_that_exists(recount, live):
    codes = {s["cds"] for s in live["schools"]}
    assert {n["cds"] for n in live["language-needs"]} == codes
    assert all(c in recount["enrollment"] for c in codes)
    for s in live["schools"]:
        assert s["enrollment"] == recount["enrollment"][s["cds"]]


def test_engine_agrees_with_the_independent_recount(recount):
    sys.path.insert(0, str(ROOT / "pipeline" / "threshold"))
    import threshold as engine
    schools = engine.school_enrollment(RAW / "cdenroll2526.txt")
    pairs = engine.compute_school_pairs(schools, engine.language_counts(RAW / "elsch25.txt", "TOTAL_EL"),
                                        engine.language_counts(RAW / "fepsch25.txt", "TOTAL"))
    assert {(p["cds_code"], p["lc"]) for p in pairs} == set(recount["school_pairs"])
    assert len(schools) == len(recount["enrollment"])
    for p in pairs:
        _label, el, fep, enr = recount["school_pairs"][(p["cds_code"], p["lc"])]
        assert (p["el"], p["fep"], p["enrollment"]) == (el, fep, enr)


def test_no_suppressed_counts_in_the_2025_26_files():
    """The engine can flag a hidden ('*') count; CDE's school-level language files hold digits only this year.
    If this fails, CDE changed the format: read pipeline/threshold/threshold.py (count_unknown) and publish.merge_pairs."""
    for fname, col in (("elsch25.txt", "TOTAL_EL"), ("fepsch25.txt", "TOTAL")):
        ix, rows = read_rows(RAW / fname)
        assert all(r[ix[col]].strip().isdigit() for r in rows), fname


def test_schools_at_exactly_15_percent_in_the_real_data_are_published(recount, live, crawled):
    """3 of 20 and 72 of 480 are exactly 15.0000%. They must be in the files and in the published rows (if crawled)."""
    exact = {k: v for k, v in recount["folded"].items() if (v[0] + v[1]) * 20 == v[2] * 3}
    assert exact, "expected schools at exactly 15.0% in the real files"
    published = {(n["cds"], n["language"]): n["percent"] for n in live["language-needs"]}
    for (code, language) in exact:
        if cds14(code[:7]) in crawled:
            assert published.get((code, language)) == 15.0, (code, language)


def test_district_rollup_rows_equal_distinct_district_code_language_groups(recount):
    sys.path.insert(0, str(ROOT / "pipeline" / "threshold"))
    import threshold as engine
    schools = engine.school_enrollment(RAW / "cdenroll2526.txt")
    pairs = engine.compute_school_pairs(schools, engine.language_counts(RAW / "elsch25.txt", "TOTAL_EL"),
                                        engine.language_counts(RAW / "fepsch25.txt", "TOTAL"))
    rows = engine.compute_district_languages(pairs)
    assert len(rows) == len({(c[:7], lc) for (c, lc) in recount["school_pairs"]})  # one row per district code + CDE code
    assert sum(r["school_count"] for r in rows) == len(pairs)
