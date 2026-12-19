"""Edge cases and property-style checks for the EC 48985 15% engine (pipeline/threshold/threshold.py).

The oracle for "does this pair count" is fractions.Fraction, so no float can hide a mistake.
"""
import random
from fractions import Fraction

import pytest
import threshold as t

ENR_HEAD = ["AcademicYear", "AggregateLevel", "CountyCode", "DistrictCode", "SchoolCode",
            "CountyName", "DistrictName", "SchoolName", "Charter", "ReportingCategory", "TOTAL_ENR"]
FIFTEEN = Fraction(15, 100)


def write(path, header, rows):
    path.write_text("\n".join("\t".join(map(str, r)) for r in [header, *rows]) + "\n", encoding="utf-8")
    return path


def cds(district, school):
    return f"01{district:05d}{school + 1000000:07d}"  # school codes 0000000/0000001 are not real schools


def enr_row(code, name, total, district="Test USD", charter="No"):
    return ["2025-26", "S", code[:2], code[2:7], code[7:], "Test", district, name, charter, "TA", total]


def lang_head(total):
    return ["CDS", "DISTRICT", "SCHOOL", "COUNTY", "LC", "LANGUAGE", total]


def L(code, lc, lang, n):
    return [code, "d", "s", "c", lc, lang, n]


def build(tmp_path, schools, el_rows, fep_rows):
    """schools: [(code, name, enrollment[, district])]. Returns the engine's pairs."""
    rows = [enr_row(s[0], s[1], s[2], *(s[3:4])) for s in schools]
    enr = t.school_enrollment(write(tmp_path / "enr.txt", ENR_HEAD, rows))
    el = t.language_counts(write(tmp_path / "el.txt", lang_head("TOTAL_EL"), el_rows), "TOTAL_EL")
    fep = t.language_counts(write(tmp_path / "fep.txt", lang_head("TOTAL"), fep_rows), "TOTAL")
    return t.compute_school_pairs(enr, el, fep)


# ---------- exactly 15% and rounding ----------

@pytest.mark.parametrize("enrollment,count", [(20, 3), (40, 6), (100, 15), (200, 30), (2000, 300), (6667, 1001)])
def test_exact_15_percent_counts_for_many_sizes(tmp_path, enrollment, count):
    # 3/20, 6/40, 15/100 are exactly 15.0000%. 1001/6667 is just above (15.0142%).
    assert Fraction(count, enrollment) >= FIFTEEN
    code = cds(1, 1)
    res = build(tmp_path, [(code, "S", enrollment)], [L(code, "01", "Spanish", count)], [])
    assert len(res) == 1


@pytest.mark.parametrize("enrollment,count", [(20, 2), (100, 14), (6667, 1000), (1000000, 149999), (7, 1), (13, 1)])
def test_just_below_15_percent_excluded(tmp_path, enrollment, count):
    assert Fraction(count, enrollment) < FIFTEEN
    code = cds(1, 1)
    assert build(tmp_path, [(code, "S", enrollment)], [L(code, "01", "Spanish", count)], []) == []


def test_matches_fraction_oracle_for_every_small_school(tmp_path):
    """Every enrollment 1..120 and every count 1..enrollment: engine decision == exact-fraction decision."""
    for enrollment in range(1, 121):
        code = cds(1, enrollment)
        for count in range(1, enrollment + 1):
            res = t.compute_school_pairs({code: ("S", "D", enrollment, False)},
                                         {(code, "01"): ("Spanish", count)}, {})
            assert bool(res) == (Fraction(count, enrollment) >= FIFTEEN), (enrollment, count)


def test_random_large_schools_match_fraction_oracle():
    rng = random.Random(48985)
    for _ in range(5000):
        enrollment = rng.randint(1, 20000)
        edge = -(-enrollment * 15 // 100)  # smallest count that is >= 15%
        count = max(1, min(enrollment, edge + rng.choice([-2, -1, 0, 0, 1, 2])))
        res = t.compute_school_pairs({"c": ("S", "D", enrollment, False)}, {("c", "01"): ("Spanish", count)}, {})
        assert bool(res) == (Fraction(count, enrollment) >= FIFTEEN), (enrollment, count)


def test_el_plus_fep_added_before_comparing(tmp_path):
    """9 + 6 of 100 is 15% even though neither is 15% alone; 9 + 5 is not."""
    code = cds(1, 1)
    assert len(build(tmp_path, [(code, "S", 100)], [L(code, "01", "Spanish", 9)], [L(code, "01", "Spanish", 6)])) == 1
    assert build(tmp_path, [(code, "S", 100)], [L(code, "01", "Spanish", 9)], [L(code, "01", "Spanish", 5)]) == []


def test_percent_string_is_four_decimals_and_never_below_15_for_a_kept_pair():
    # The printed percent of a kept pair is never below 15.0000 and always has four decimals.
    rng = random.Random(7)
    for _ in range(3000):
        enrollment = rng.randint(1, 100000)
        count = max(1, -(-enrollment * 15 // 100))
        (row,) = t.compute_school_pairs({"c": ("S", "D", enrollment, False)}, {("c", "01"): ("Spanish", count)}, {})
        assert float(row["percent"]) >= 15.0
        assert len(row["percent"].split(".")[1]) == 4


def test_100_percent_school(tmp_path):
    code = cds(1, 1)
    (row,) = build(tmp_path, [(code, "S", 30)], [L(code, "01", "Spanish", 18)], [L(code, "01", "Spanish", 12)])
    assert row["percent"] == "100.0000"


def test_two_languages_both_over_15_are_both_kept(tmp_path):
    code = cds(1, 1)
    res = build(tmp_path, [(code, "S", 100)],
                [L(code, "01", "Spanish", 40), L(code, "02", "Vietnamese", 16), L(code, "03", "Korean", 14)], [])
    assert [r["language"] for r in res] == ["Spanish", "Vietnamese"]


# ---------- tiny schools ----------

@pytest.mark.parametrize("enrollment,tiny", [(1, True), (2, True), (49, True), (50, False), (51, False)])
def test_tiny_flag_boundary(tmp_path, enrollment, tiny):
    code = cds(1, 1)
    (row,) = build(tmp_path, [(code, "S", enrollment)], [L(code, "01", "Spanish", enrollment)], [])
    assert row["tiny_enrollment"] is tiny


def test_one_student_school_is_100_percent_and_flagged(tmp_path):
    code = cds(1, 1)
    (row,) = build(tmp_path, [(code, "S", 1)], [L(code, "01", "Spanish", 1)], [])
    assert row["percent"] == "100.0000" and row["tiny_enrollment"] is True


def test_tiny_school_with_two_of_thirteen_is_kept(tmp_path):
    code = cds(1, 1)
    assert len(build(tmp_path, [(code, "S", 13)], [L(code, "01", "Spanish", 2)], [])) == 1  # 15.38%


# ---------- schools missing from enrollment / enrollment problems ----------

def test_language_rows_for_school_not_in_enrollment_are_skipped(tmp_path):
    a, ghost = cds(1, 1), cds(1, 2)
    res = build(tmp_path, [(a, "A", 100)], [L(ghost, "01", "Spanish", 50), L(a, "01", "Spanish", 20)], [])
    assert [r["cds_code"] for r in res] == [a]


def test_school_with_no_language_rows_yields_nothing(tmp_path):
    a, b = cds(1, 1), cds(1, 2)
    res = build(tmp_path, [(a, "A", 100), (b, "B", 100)], [L(a, "01", "Spanish", 20)], [])
    assert [r["cds_code"] for r in res] == [a]


def test_suppressed_enrollment_drops_school(tmp_path):
    a = cds(1, 1)
    rows = [enr_row(a, "A", "*")]
    enr = t.school_enrollment(write(tmp_path / "enr.txt", ENR_HEAD, rows))
    assert enr == {}


def test_non_school_cds_codes_are_ignored(tmp_path):
    rows = [enr_row("01000010000000", "District", 100), enr_row("01000010000001", "Nonpublic", 100),
            enr_row("0100001010001", "13 digits", 100), enr_row("0100001010000X", "letter", 100),
            enr_row(cds(1, 5), "Real", 100)]
    assert list(t.school_enrollment(write(tmp_path / "enr.txt", ENR_HEAD, rows))) == [cds(1, 5)]


def test_other_year_and_level_rows_ignored(tmp_path):
    code = cds(1, 1)
    good = enr_row(code, "A", 100)
    old = ["2024-25", *good[1:]]
    district_level = [good[0], "D", *good[2:]]
    enr = t.school_enrollment(write(tmp_path / "enr.txt", ENR_HEAD, [old, district_level, good]))
    assert enr[code][2] == 100


def test_duplicate_school_enrollment_raises(tmp_path):
    code = cds(1, 1)
    p = write(tmp_path / "enr.txt", ENR_HEAD, [enr_row(code, "A", 100), enr_row(code, "A", 100)])
    with pytest.raises(ValueError):
        t.school_enrollment(p)


def test_missing_enrollment_column_raises(tmp_path):
    p = write(tmp_path / "enr.txt", ["AcademicYear", "TOTAL_ENR"], [["2025-26", 5]])
    with pytest.raises(ValueError, match="missing columns"):
        t.school_enrollment(p)


def test_header_case_and_spaces_are_forgiven(tmp_path):
    code = cds(1, 1)
    head = [h.lower() + " " for h in ENR_HEAD]
    p = write(tmp_path / "enr.txt", head, [enr_row(code, "A", 100)])
    assert code in t.school_enrollment(p)


def test_quoted_school_name_with_comma_and_cp1252_file(tmp_path):
    code = cds(1, 1)
    p = tmp_path / "enr.txt"
    row = enr_row(code, '"Kirby, Dorothy Camp"', 59)
    p.write_bytes(("\n".join("\t".join(map(str, r)) for r in [ENR_HEAD, row]) + "\n").encode("cp1252"))
    assert t.school_enrollment(p)[code][0] == "Kirby, Dorothy Camp"
    row = enr_row(cds(1, 2), "Para Los Niños Middle", 285)
    p.write_bytes(("\n".join("\t".join(map(str, r)) for r in [ENR_HEAD, row]) + "\n").encode("cp1252"))
    assert t.school_enrollment(p)[cds(1, 2)][0] == "Para Los Niños Middle"


def test_utf8_bom_is_stripped(tmp_path):
    code = cds(1, 1)
    p = tmp_path / "enr.txt"
    p.write_bytes(b"\xef\xbb\xbf" + "\n".join("\t".join(map(str, r)) for r in [ENR_HEAD, enr_row(code, "A", 9)]).encode())
    assert code in t.school_enrollment(p)


def test_charter_yes_values(tmp_path):
    codes = [cds(1, i) for i in range(1, 5)]
    rows = [enr_row(codes[0], "A", 10, charter="Y"), enr_row(codes[1], "B", 10, charter="yes"),
            enr_row(codes[2], "C", 10, charter="No"), enr_row(codes[3], "D", 10, charter="")]
    enr = t.school_enrollment(write(tmp_path / "enr.txt", ENR_HEAD, rows))
    assert [enr[c][3] for c in codes] == [True, True, False, False]


# ---------- combined Chinese codes (engine keeps CDE's own codes apart) ----------

def test_chinese_codes_are_not_combined_by_the_engine(tmp_path):
    """Mandarin 10% + Cantonese 10% = 20% of the school, but neither code reaches 15% alone: engine returns nothing.
    (The site's merge step only adds codes that each qualified. This is the conservative reading of 'a single language'.)"""
    code = cds(1, 1)
    res = build(tmp_path, [(code, "S", 100)],
                [L(code, "17", "Mandarin (Putonghua)", 10), L(code, "18", "Cantonese", 10)], [])
    assert res == []


def test_two_chinese_codes_both_over_15_stay_two_pairs_in_engine(tmp_path):
    code = cds(1, 1)
    res = build(tmp_path, [(code, "S", 100)],
                [L(code, "17", "Mandarin (Putonghua)", 16), L(code, "18", "Cantonese", 20)], [])
    assert sorted(r["lc"] for r in res) == ["17", "18"]
    rolled = t.compute_district_languages(res)
    assert len(rolled) == 2  # two CDE codes -> two rollup rows; publish.merge_pairs folds them into one "Chinese"


def test_same_language_same_code_split_between_el_and_fep_is_one_pair(tmp_path):
    code = cds(1, 1)
    res = build(tmp_path, [(code, "S", 100)], [L(code, "17", "Mandarin (Putonghua)", 8)],
                [L(code, "17", "Mandarin (Putonghua)", 8)])
    assert len(res) == 1 and res[0]["percent"] == "16.0000"


def test_el_and_fep_label_mismatch_uses_el_label(tmp_path):
    code = cds(1, 1)
    (row,) = build(tmp_path, [(code, "S", 100)], [L(code, "17", "Mandarin (Putonghua)", 8)],
                   [L(code, "17", "Mandarin Chinese", 8)])
    assert row["language"] == "Mandarin (Putonghua)"


# ---------- FEP-only languages and suppressed counts ----------

def test_fep_only_language_has_zero_el(tmp_path):
    code = cds(1, 1)
    (row,) = build(tmp_path, [(code, "S", 100)], [], [L(code, "45", "Hmong; Mong", 20)])
    assert (row["el"], row["fep"], row["language"]) == (0, 20, "Hmong; Mong")


def test_fep_only_language_below_threshold_excluded(tmp_path):
    code = cds(1, 1)
    assert build(tmp_path, [(code, "S", 100)], [], [L(code, "45", "Hmong; Mong", 14)]) == []


def test_fep_only_language_in_a_school_that_has_other_el_languages(tmp_path):
    code = cds(1, 1)
    res = build(tmp_path, [(code, "S", 100)], [L(code, "01", "Spanish", 30)], [L(code, "45", "Hmong; Mong", 20)])
    assert [(r["lc"], r["el"], r["fep"]) for r in res] == [("01", 30, 0), ("45", 0, 20)]


def test_suppressed_el_count_flagged_when_pair_still_qualifies(tmp_path):
    code = cds(1, 1)
    (row,) = build(tmp_path, [(code, "S", 100)], [L(code, "01", "Spanish", "*")], [L(code, "01", "Spanish", 20)])
    assert row["count_unknown"] is True and row["el"] == "" and row["fep"] == 20


def test_known_limit_hidden_count_counts_as_zero_when_deciding(tmp_path):
    """A hidden ('*') count is treated as 0 for the 15% decision, so a pair that only qualifies if the hidden count
    is large is left out (understates, never overstates). CDE's 2025-26 school files have no hidden counts at all
    (test_recount_803.py::test_no_suppressed_counts_in_the_2025_26_files), so nothing is lost today."""
    code = cds(1, 1)
    assert build(tmp_path, [(code, "S", 100)], [L(code, "01", "Spanish", "*")], [L(code, "01", "Spanish", 10)]) == []


def test_both_counts_suppressed_means_no_pair(tmp_path):
    code = cds(1, 1)
    assert build(tmp_path, [(code, "S", 100)], [L(code, "01", "Spanish", "*")], [L(code, "01", "Spanish", "*")]) == []


@pytest.mark.parametrize("label", ["English", "Total", "ALL LANGUAGES", "All Other", "Unknown", "Undetermined",
                                   "Multiple languages", "Other non-English languages",
                                   "Uncoded languages (Other non-English languages)", "  english  "])
def test_catch_all_labels_never_become_a_language(tmp_path, label):
    code = cds(1, 1)
    assert build(tmp_path, [(code, "S", 100)], [L(code, "99", label, 90)], []) == []


def test_blank_language_code_is_skipped(tmp_path):
    code = cds(1, 1)
    assert build(tmp_path, [(code, "S", 100)], [L(code, "", "Spanish", 90)], []) == []


def test_language_label_whitespace_and_unicode_normalized():
    assert t.normalize_language("  Spanish;\u00a0 Castilian ") == "Spanish; Castilian"
    assert t.normalize_language("Ｓpanish") == "Spanish"  # full-width letter -> plain


# ---------- numerator can never exceed enrollment ----------

def test_el_plus_fep_over_enrollment_raises(tmp_path):
    code = cds(1, 1)
    with pytest.raises(ValueError, match="exceeds"):
        build(tmp_path, [(code, "S", 10)], [L(code, "01", "Spanish", 6)], [L(code, "01", "Spanish", 5)])


def test_equal_to_enrollment_is_allowed(tmp_path):
    code = cds(1, 1)
    assert len(build(tmp_path, [(code, "S", 10)], [L(code, "01", "Spanish", 5)], [L(code, "01", "Spanish", 5)])) == 1


# ---------- district with many schools / rollup ----------

def many_schools(n, enrollment=100, share=20, district="Big USD"):
    schools = [(cds(7, i + 1), f"School {i + 1:03d}", enrollment, district) for i in range(n)]
    el = [L(s[0], "01", "Spanish", share + (i % 30)) for i, s in enumerate(schools)]
    return schools, el


def test_district_with_300_schools_rolls_up_to_one_row(tmp_path):
    schools, el = many_schools(300)
    pairs = build(tmp_path, schools, el, [])
    assert len(pairs) == 300
    (row,) = t.compute_district_languages(pairs)
    assert row["school_count"] == 300 and row["district"] == "Big USD"
    listed = row["schools"].split("; ")
    assert len(listed) == 300
    pct = [float(x.rsplit("(", 1)[1].rstrip("%)")) for x in listed]
    assert pct == sorted(pct, reverse=True)


def test_district_only_lists_schools_that_cross_15(tmp_path):
    schools = [(cds(7, i + 1), f"S{i}", 100, "D") for i in range(10)]
    el = [L(s[0], "01", "Spanish", 14 if i % 2 else 15) for i, s in enumerate(schools)]
    pairs = build(tmp_path, schools, el, [])
    (row,) = t.compute_district_languages(pairs)
    assert row["school_count"] == 5


def test_rollup_is_independent_of_input_order(tmp_path):
    schools, el = many_schools(60)
    a = t.compute_district_languages(build(tmp_path, schools, el, []))
    shuffled = el[:]
    random.Random(1).shuffle(shuffled)
    (tmp_path / "again").mkdir()
    b = t.compute_district_languages(build(tmp_path / "again", list(reversed(schools)), shuffled, []))
    assert a == b


def test_same_district_two_languages_two_rows_and_two_districts_same_language(tmp_path):
    s = [(cds(1, 1), "A", 100, "D1"), (cds(2, 1), "B", 100, "D2")]
    el = [L(s[0][0], "01", "Spanish", 30), L(s[0][0], "02", "Korean", 20), L(s[1][0], "01", "Spanish", 30)]
    rows = t.compute_district_languages(build(tmp_path, s, el, []))
    assert [(r["district"], r["language"]) for r in rows] == [("D1", "Spanish"), ("D1", "Korean"), ("D2", "Spanish")]  # sorted by district, then CDE code (01 < 02)


def test_equal_percent_schools_are_listed_by_school_code(tmp_path):
    s = [(cds(1, i), f"S{i}", 100, "D") for i in (3, 1, 2)]
    el = [L(x[0], "01", "Spanish", 20) for x in s]
    (row,) = t.compute_district_languages(build(tmp_path, s, el, []))
    assert row["schools"] == "S1 (20.00%); S2 (20.00%); S3 (20.00%)"


def test_two_districts_with_one_name_stay_separate(tmp_path):
    """CDE has different districts with the same name (Washington Unified in Yolo and in Fresno County).
    The rollup used to group by name and merge them; it now groups by the county+district code."""
    s = [(cds(1, 1), "A", 100, "Washington Unified"), (cds(2, 1), "B", 100, "Washington Unified")]
    el = [L(x[0], "01", "Spanish", 20) for x in s]
    rows = t.compute_district_languages(build(tmp_path, s, el, []))
    assert [(r["district"], r["district_cds"], r["school_count"]) for r in rows] == [
        ("Washington Unified", "0100001" + "0000000", 1), ("Washington Unified", "0100002" + "0000000", 1)]


def test_same_district_number_in_two_counties_stays_separate(tmp_path):
    a, b = "01" + "00001" + "1000001", "02" + "00001" + "1000001"
    s = [(a, "A", 100, "Union ESD"), (b, "B", 100, "Union ESD")]
    el = [L(x[0], "01", "Spanish", 20) for x in s]
    rows = t.compute_district_languages(build(tmp_path, s, el, []))
    assert [r["district_cds"] for r in rows] == ["0100001" + "0000000", "0200001" + "0000000"]


def test_rollup_refuses_a_bad_cds_code():
    bad = {"cds_code": "123", "district": "D", "lc": "01", "language": "Spanish", "school": "S", "percent": "20.0000"}
    with pytest.raises(ValueError, match="CDS"):
        t.compute_district_languages([bad])


def test_rollup_does_not_depend_on_pair_order(tmp_path):
    schools = [(cds(d, i), f"S{d}{i}", 100, f"D{d}") for d in (1, 2) for i in (1, 2, 3)]
    pairs = build(tmp_path, schools, [L(x[0], "01", "Spanish", 20 + n) for n, x in enumerate(schools)], [])
    expected = t.compute_district_languages(pairs)
    for seed in range(5):
        shuffled = list(pairs)
        random.Random(seed).shuffle(shuffled)
        assert t.compute_district_languages(shuffled) == expected


def test_two_schools_of_one_district_share_one_row(tmp_path):
    s = [(cds(1, 1), "A", 100, "Union ESD"), (cds(1, 2), "B", 100, "Union ESD")]
    el = [L(x[0], "01", "Spanish", 20) for x in s]
    (row,) = t.compute_district_languages(build(tmp_path, s, el, []))
    assert row["school_count"] == 2 and row["district_cds"] == "0100001" + "0000000"


# ---------- run(): files on disk ----------

def test_run_writes_both_csvs_with_stable_headers(tmp_path):
    code = cds(1, 1)
    enr = write(tmp_path / "enr.txt", ENR_HEAD, [enr_row(code, "A", 100)])
    el = write(tmp_path / "el.txt", lang_head("TOTAL_EL"), [L(code, "01", "Spanish", 20)])
    fep = write(tmp_path / "fep.txt", lang_head("TOTAL"), [])
    out = tmp_path / "out"
    out.mkdir()
    t.run(enr, el, fep, out)
    head = (out / "schools-15pct.csv").read_text().splitlines()[0]
    assert head == ",".join(t.SCHOOL_COLUMNS)
    assert (out / "districts-languages.csv").read_text().splitlines()[0] == "district,lc,language,school_count,schools,district_cds"


def test_run_refuses_empty_result(tmp_path):
    code = cds(1, 1)
    enr = write(tmp_path / "enr.txt", ENR_HEAD, [enr_row(code, "A", 100)])
    el = write(tmp_path / "el.txt", lang_head("TOTAL_EL"), [L(code, "01", "Spanish", 5)])
    fep = write(tmp_path / "fep.txt", lang_head("TOTAL"), [])
    with pytest.raises(ValueError, match="No qualifying"):
        t.run(enr, el, fep, tmp_path)


def test_run_is_deterministic(tmp_path):
    schools, el = many_schools(40)
    rows = [enr_row(s[0], s[1], s[2], s[3]) for s in schools]
    enr = write(tmp_path / "enr.txt", ENR_HEAD, rows)
    elf = write(tmp_path / "el.txt", lang_head("TOTAL_EL"), el)
    fep = write(tmp_path / "fep.txt", lang_head("TOTAL"), [])
    for name in ("a", "b"):
        (tmp_path / name).mkdir()
        t.run(enr, elf, fep, tmp_path / name)
    for f in ("schools-15pct.csv", "districts-languages.csv"):
        assert (tmp_path / "a" / f).read_bytes() == (tmp_path / "b" / f).read_bytes()
