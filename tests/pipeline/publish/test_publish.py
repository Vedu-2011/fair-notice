import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pipeline" / "threshold"))
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pipeline" / "publish"))
import publish as p  # noqa: E402

D1, D2, D3 = "0100001" + "0000000", "0100002" + "0000000", "0100003" + "0000000"
PDF = {"tagged": True, "hasText": True, "langSet": True, "titleSet": False, "pages": 3,
       "verapdf": {"profile": "PDF/UA-1", "passed": False, "failedRules": 2}}


def notice(i, cds, lang, year="2026-27", kind="annual-parent-rights", fmt="pdf"):
    return {"id": i, "districtCds": cds, "kind": kind, "languageClaimed": lang, "languageDetected": lang,
            "schoolYear": year, "url": f"https://d.example/{i}.pdf", "format": fmt, "foundVia": "district-page",
            "checkedAt": "2026-12-12T10:00:00-08:00", "pdf": PDF if fmt == "pdf" else None}


@pytest.fixture
def crawl(tmp_path):
    d = tmp_path / "crawl"
    d.mkdir()
    (d / "districts.csv").write_text(
        "cds,name,county,enrollment,site_url,how_found,site_verified,nces_website,note,crawled,notice_verdict,notice_why,current_notices,current_years,current_languages\n"
        "0100001,Alpha USD,Alameda,1000,https://alpha.example,x,yes,,,yes,Found,,1,,\n"
        "0100002,Beta USD,Alameda,500,https://beta.example,x,yes,,,yes,Found,,1,,\n"
        "0100003,Gamma USD,Alameda,300,https://gamma.example,x,no,,,yes,Can't tell,,0,,\n"
        "0100004,Skipped USD,Alameda,300,,x,no,,,no,,,,,\n")
    rows = [notice("a-en", D1, "English"), notice("a-es", D1, "Spanish"), notice("a-zh", D1, "Chinese"),
            notice("b-en", D2, "English"), notice("b-es-old", D2, "Spanish", year="2022-23"),
            notice("a-html", D1, "English", fmt="html"), notice("c-hb", D3, "English", kind="handbook")]
    (d / "notices.jsonl").write_text("\n".join(json.dumps(r) for r in rows) + "\n")
    (d / "notices.extra.jsonl").write_text(
        "\n".join(json.dumps({"id": r["id"], "robotsOverride": r["id"] == "a-zh"}) for r in rows) + "\n")
    return d


def tsv(path, header, rows):
    path.write_text("\n".join("\t".join(map(str, r)) for r in [header, *rows]) + "\n")


@pytest.fixture
def raw(tmp_path):
    d = tmp_path / "raw"
    d.mkdir()
    tsv(d / "cdenroll2526.txt",
        ["AcademicYear", "AggregateLevel", "CountyCode", "DistrictCode", "SchoolCode", "CountyName", "DistrictName",
         "SchoolName", "Charter", "ReportingCategory", "TOTAL_ENR"],
        [["2025-26", "S", "01", "00001", f"010000{i}", "Alameda", "Alpha USD", f"S{i}", "No", "TA", 100] for i in (1, 2)]
        + [["2025-26", "S", "01", "00002", "0100001", "Alameda", "Beta USD", "B1", "No", "TA", 100],
           ["2025-26", "S", "01", "00003", "0100001", "Alameda", "Gamma USD", "G1", "No", "TA", 100]])
    head = lambda t: ["CDS", "DISTRICT", "SCHOOL", "COUNTY", "LC", "LANGUAGE", t]  # noqa: E731
    row = lambda cds, lc, lang, n: [cds, "d", "s", "c", lc, lang, n]  # noqa: E731
    tsv(d / "elsch25.txt", head("TOTAL_EL"),
        [row("01000010100001", "01", "Spanish", 20), row("01000010100001", "03", "Mandarin", 15),
         row("01000010100002", "03", "Mandarin", 9),  # 9 + 6 FEP = exactly 15
         row("01000020100001", "01", "Spanish", 15), row("01000030100001", "02", "Vietnamese", 15)])
    tsv(d / "fepsch25.txt", head("TOTAL"), [row("01000010100002", "03", "Mandarin", 6)])
    return d


def read(out, name):
    return json.loads((out / f"{name}.json").read_text())


def test_access_only_publishes_no_language_data(crawl, tmp_path):
    out = tmp_path / "out"
    m = p.build(crawl, tmp_path / "nothing", out)
    assert (m["mode"], m["languageData"]) == ("ACCESS-ONLY", "pending")
    assert read(out, "findings") == [] and read(out, "language-needs") == [] and read(out, "schools") == []
    assert len(read(out, "districts")) == 3  # the uncrawled district is not published
    s = m["summary"]
    assert "pairsRequired" not in s
    assert s["districtsCrawled"]["value"] == 3
    assert s["districtsWithCurrentNotice"]["value"] == 2  # Alpha and Beta; Gamma only has a handbook
    assert s["pdfsChecked"]["value"] == 5  # a-zh dropped for robots, html has none
    assert s["pdfChecksDroppedForRobots"]["value"] == 1
    assert s["pdfsTagged"]["value"] == 5 and s["pdfUaPass"]["value"] == 0


def test_robots_override_rows_lose_their_pdf_checks(crawl, tmp_path):
    out = tmp_path / "out"
    p.build(crawl, tmp_path / "nothing", out)
    by_id = {n["id"]: n for n in read(out, "notices")}
    assert by_id["a-zh"]["pdf"] is None and by_id["a-en"]["pdf"]["pages"] == 3


def test_honored_export_is_preferred(crawl, tmp_path):
    (crawl / "out-honor").mkdir()
    (crawl / "out-honor" / "notices.jsonl").write_text(json.dumps(notice("only", D1, "English")) + "\n")
    out = tmp_path / "out"
    p.build(crawl, tmp_path / "nothing", out)
    assert [n["id"] for n in read(out, "notices")] == ["only"]


def test_full_mode_verdicts(crawl, raw, tmp_path):
    out = tmp_path / "out"
    m = p.build(crawl, raw, out)
    assert (m["mode"], m["languageData"]) == ("FULL", "ready")
    verdicts = {(f["districtCds"], f["language"]): f["verdict"] for f in read(out, "findings")}
    assert verdicts == {
        (D1, "Spanish"): "Found",
        (D1, "Mandarin"): "Found",  # Chinese notice matches Mandarin; the 9+6 exact-15% school counts
        (D2, "Spanish"): "Can't tell",  # only a 2022-23 Spanish copy
        (D3, "Vietnamese"): "Can't tell",  # site not verified, no current notice
    }
    needs = read(out, "language-needs")
    assert any(n["percent"] == 15.0 and n["meetsThreshold"] for n in needs)
    s = m["summary"]
    assert s["pairsRequired"]["value"] == 4 and s["found"]["value"] == 2 and s["cantTell"]["value"] == 2
    assert s["foundRateSpanishPercent"]["value"] == 50.0 and s["foundRateNonSpanishPercent"]["value"] == 50.0


def test_not_found_online_needs_a_current_english_notice(crawl, raw, tmp_path):
    rows = [json.loads(x) for x in (crawl / "notices.jsonl").read_text().splitlines()]
    rows = [r for r in rows if r["id"] != "a-es"]  # Alpha now has English but no Spanish
    (crawl / "notices.jsonl").write_text("\n".join(json.dumps(r) for r in rows) + "\n")
    out = tmp_path / "out"
    p.build(crawl, raw, out)
    f = next(f for f in read(out, "findings") if f["districtCds"] == D1 and f["language"] == "Spanish")
    assert f["verdict"] == "Not found online" and f["evidence"][0]["kind"] == "page-checked"


def test_written_language_map():
    assert p.written("Cantonese") == "Chinese" and p.written("Filipino") == "Tagalog" and p.written("Hmong") == "Hmong"
