import pytest
import threshold as t

ENR_HEAD = ["AcademicYear", "AggregateLevel", "CountyCode", "DistrictCode", "SchoolCode",
            "CountyName", "DistrictName", "SchoolName", "Charter", "ReportingCategory", "TOTAL_ENR"]


def write(path, header, rows):
    path.write_text("\n".join("\t".join(map(str, r)) for r in [header, *rows]) + "\n")
    return path


def enr_row(cds, name, total, charter="No", district="Test USD", cat="TA"):
    return ["2025-26", "S", cds[:2], cds[2:7], cds[7:], "Test", district, name, charter, cat, total]


def lang_head(total):
    return ["CDS", "DISTRICT", "SCHOOL", "COUNTY", "LC", "LANGUAGE", total]


@pytest.fixture
def schools(tmp_path):
    rows = [
        enr_row("01000010100001", "Exact", 100), enr_row("01000010100002", "Below", 100),
        enr_row("01000010100003", "Tiny", 10), enr_row("01000010100004", "Charter", 200, "Yes"),
        enr_row("01000010100005", "Empty", 0), enr_row("01000010100006", "Wrong cat", 100, cat="RB"),
        enr_row("01000010000000", "District row", 100),
    ]
    return t.school_enrollment(write(tmp_path / "enr.txt", ENR_HEAD, rows))


def pairs(schools, tmp_path, el_rows, fep_rows):
    el = t.language_counts(write(tmp_path / "el.txt", lang_head("TOTAL_EL"), el_rows), "TOTAL_EL")
    fep = t.language_counts(write(tmp_path / "fep.txt", lang_head("TOTAL"), fep_rows), "TOTAL")
    return t.compute_school_pairs(schools, el, fep)


def L(cds, lc, lang, n):
    return [cds, "d", "s", "c", lc, lang, n]


def test_filters_enrollment_rows(schools):
    assert set(schools) == {"01000010100001", "01000010100002", "01000010100003", "01000010100004"}
    assert schools["01000010100004"][3] is True


def test_exactly_15_percent_counts(schools, tmp_path):
    res = pairs(schools, tmp_path, [L("01000010100001", "01", "Spanish", 10)],
                [L("01000010100001", "01", "Spanish", 5)])
    assert len(res) == 1 and res[0]["percent"] == "15.0000"


def test_just_below_15_excluded(schools, tmp_path):
    assert pairs(schools, tmp_path, [L("01000010100002", "01", "Spanish", 14)], []) == []


def test_missing_fep_row_treated_as_zero(schools, tmp_path):
    res = pairs(schools, tmp_path, [L("01000010100001", "01", "Spanish", 20)], [])
    assert res[0]["fep"] == 0 and res[0]["el"] == 20


def test_missing_el_row_uses_fep_label(schools, tmp_path):
    res = pairs(schools, tmp_path, [], [L("01000010100001", "17", "Mandarin (Putonghua)", 30)])
    assert res[0]["language"] == "Mandarin (Putonghua)"


def test_tiny_school_kept_and_flagged(schools, tmp_path):
    res = pairs(schools, tmp_path, [L("01000010100003", "01", "Spanish", 2)], [])
    assert res[0]["tiny_enrollment"] is True


def test_charter_flagged(schools, tmp_path):
    res = pairs(schools, tmp_path, [L("01000010100004", "01", "Spanish", 40)], [])
    assert res[0]["charter"] is True


def test_zero_enrollment_school_skipped(schools, tmp_path):
    assert pairs(schools, tmp_path, [L("01000010100005", "01", "Spanish", 5)], []) == []


def test_suppressed_count_flagged(schools, tmp_path):
    res = pairs(schools, tmp_path, [L("01000010100001", "01", "Spanish", 20)],
                [L("01000010100001", "01", "Spanish", "*")])
    assert res[0]["count_unknown"] is True and res[0]["fep"] == ""


def test_excluded_labels_and_language_normalization(tmp_path):
    p = write(tmp_path / "el.txt", lang_head("TOTAL_EL"), [
        L("x", "00", "English", 5), L("x", "99", "Total", 5), L("x", "01", "  Spanish  ", 3)])
    got = t.language_counts(p, "TOTAL_EL")
    assert list(got) == [("x", "01")] and got[("x", "01")][0] == "Spanish"


def test_duplicate_key_raises(tmp_path):
    p = write(tmp_path / "el.txt", lang_head("TOTAL_EL"),
              [L("x", "01", "Spanish", 1), L("x", "01", "Spanish", 2)])
    with pytest.raises(ValueError):
        t.language_counts(p, "TOTAL_EL")


def test_missing_column_raises(tmp_path):
    p = write(tmp_path / "el.txt", ["CDS", "LC"], [["x", "01"]])
    with pytest.raises(ValueError):
        t.language_counts(p, "TOTAL_EL")


def test_numerator_over_enrollment_raises(schools, tmp_path):
    with pytest.raises(ValueError):
        pairs(schools, tmp_path, [L("01000010100002", "01", "Spanish", 101)], [])


def test_district_rollup_and_run(tmp_path):
    enr = write(tmp_path / "enr.txt", ENR_HEAD, [
        enr_row("01000010100001", "A", 100), enr_row("01000010100002", "B", 100)])
    el = write(tmp_path / "el.txt", lang_head("TOTAL_EL"), [
        L("01000010100001", "01", "Spanish", 20), L("01000010100002", "01", "Spanish", 30)])
    fep = write(tmp_path / "fep.txt", lang_head("TOTAL"), [])
    p, d = t.run(enr, el, fep, tmp_path)
    assert len(p) == 2 and len(d) == 1 and d[0]["school_count"] == 2
    assert d[0]["schools"].startswith("B (30.00%)")
    assert (tmp_path / "schools-15pct.csv").exists() and (tmp_path / "districts-languages.csv").exists()
