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
    assert "pairsRequired" not in s and m["languageDataYear"] is None
    assert s["districtsCrawled"] == 3
    assert s["districtsWithCurrentNotice"] == 3  # Gamma counts: a 2026-27 handbook not known to lack the notice
    assert s["pdfsChecked"] == 5  # a-zh dropped for robots, html has none
    assert s["pdfChecksDroppedForRobots"] == 1
    assert s["pdfsTagged"] == 5 and s["pdfUaPass"] == 0


def test_robots_override_rows_lose_their_pdf_checks(crawl, tmp_path):
    out = tmp_path / "out"
    p.build(crawl, tmp_path / "nothing", out)
    by_id = {n["id"]: n for n in read(out, "notices")}
    assert by_id["a-zh"]["pdf"] is None and by_id["a-en"]["pdf"]["pages"] == 3


def test_honored_export_is_preferred(crawl, tmp_path):
    (crawl / "out-honor").mkdir()
    (crawl / "out-honor" / "districts.csv").write_text((crawl / "districts.csv").read_text())
    (crawl / "out-honor" / "notices.jsonl").write_text(json.dumps(notice("only", D1, "English")) + "\n")
    out = tmp_path / "out"
    p.build(crawl, tmp_path / "nothing", out)
    assert [n["id"] for n in read(out, "notices")] == ["only"]


def test_full_mode_verdicts(crawl, raw, tmp_path):
    out = tmp_path / "out"
    m = p.build(crawl, raw, out)
    assert (m["mode"], m["languageData"]) == ("FULL", "full")
    verdicts = {(f["districtCds"], f["language"]): f["verdict"] for f in read(out, "findings")}
    assert verdicts == {
        (D1, "Spanish"): "Found",
        (D1, "Chinese"): "Can't tell",  # the Chinese notice was skipped for robots.txt, so it never counts
        (D2, "Spanish"): "Can't tell",  # only a 2022-23 Spanish copy
        (D3, "Vietnamese"): "Can't tell",  # site not verified, no current notice
    }
    needs = read(out, "language-needs")
    assert any(n["percent"] == 15.0 and n["meetsThreshold"] for n in needs)
    s = m["summary"]
    assert s["pairsRequired"] == 4 and s["found"] == 1 and s["cantTell"] == 3
    assert s["foundRateSpanishPercent"] == 50.0 and s["foundRateNonSpanishPercent"] == 0.0


def test_not_found_online_needs_a_current_english_notice(crawl, raw, tmp_path):
    rows = [json.loads(x) for x in (crawl / "notices.jsonl").read_text().splitlines()]
    rows = [r for r in rows if r["id"] != "a-es"]  # Alpha now has English but no Spanish
    (crawl / "notices.jsonl").write_text("\n".join(json.dumps(r) for r in rows) + "\n")
    out = tmp_path / "out"
    p.build(crawl, raw, out)
    f = next(f for f in read(out, "findings") if f["districtCds"] == D1 and f["language"] == "Spanish")
    assert f["verdict"] == "Not found online" and f["evidence"][0]["kind"] == "page-checked"


def test_findings_and_needs_use_the_written_language(crawl, raw, tmp_path):
    out = tmp_path / "out"
    p.build(crawl, raw, out)
    assert {n["language"] for n in read(out, "language-needs")} == {"Spanish", "Chinese", "Vietnamese"}
    assert {f["language"] for f in read(out, "findings")} == {"Spanish", "Chinese", "Vietnamese"}


def test_two_cde_labels_of_one_written_language_add_up_at_a_school():
    base = {"school": "S", "district": "d", "cds_code": "01000010100001", "lc": "x", "enrollment": 200,
            "count_unknown": False, "charter": False, "tiny_enrollment": False, "percent": "0"}
    rows = p.merge_pairs([{**base, "language": "Mandarin Chinese (Putonghua, Guoyu)", "el": 20, "fep": 20},
                          {**base, "language": "Yue Chinese (Cantonese)", "el": 10, "fep": 0}])
    assert [(r["language"], r["el"], r["fep"], r["percent"]) for r in rows] == [("Chinese", 30, 20, "25.0000")]


def test_student_counts_follow_the_verdicts(crawl, raw, tmp_path):
    m = p.build(crawl, raw, tmp_path / "out")
    s = m["summary"]
    # Alpha Spanish 20 EL (Found); Alpha Chinese 15 + 9 + 6 FEP = 30 (Can't tell); Beta Spanish 15; Gamma Vietnamese 15
    assert s["studentsInFoundPairs"] == 20 and s["studentsInCantTellPairs"] == 60 and s["studentsInNotFoundPairs"] == 0
    assert s["studentsInRequiredPairs"] == 80
    assert s["districtsOwingALanguage"] == 3 and s["schoolsAt15Percent"] == 4


def test_written_language_map():
    assert p.written("Cantonese") == "Chinese" and p.written("Filipino") == "Tagalog" and p.written("Hmong") == "Hmong"
    assert p.written("Spanish; Castilian") == "Spanish" and p.written("Mandarin Chinese (Putonghua, Guoyu)") == "Chinese"
    assert p.written("Yue Chinese (Cantonese)") == "Chinese" and p.written("Panjabi; Punjabi") == "Punjabi"
    assert p.written("Persian (Farsi)") == "Farsi" and p.written("Armenian") == "Armenian"


def test_unlabeled_current_notice_blocks_not_found(crawl, raw, tmp_path):
    rows = [json.loads(x) for x in (crawl / "notices.jsonl").read_text().splitlines()]
    for r in rows:
        if r["id"] == "a-es":
            r["languageDetected"] = None
            r["languageClaimed"] = "Spanish"  # link label only: not enough for Found
    (crawl / "notices.jsonl").write_text("\n".join(json.dumps(r) for r in rows) + "\n")
    out = tmp_path / "out"
    p.build(crawl, raw, out)
    f = next(f for f in read(out, "findings") if f["districtCds"] == D1 and f["language"] == "Spanish")
    assert f["verdict"] == "Can't tell"


def test_two_spoken_languages_with_one_written_language_give_one_finding(crawl, raw, tmp_path):
    with (raw / "elsch25.txt").open("a") as h:
        h.write("\t".join(["01000010100001", "d", "s", "c", "04", "Cantonese", "30"]) + "\n")
    out = tmp_path / "out"
    p.build(crawl, raw, out)
    chinese = [f for f in read(out, "findings") if f["districtCds"] == D1 and p.written(f["language"]) == "Chinese"]
    assert len(chinese) == 1


def test_manifest_summary_is_flat_numbers(crawl, raw, tmp_path):
    m = p.build(crawl, raw, tmp_path / "out")
    assert all(isinstance(v, (int, float)) for v in m["summary"].values())
    assert m["ai"]["labeled"] == 0 and "summarySources" in m


def test_written_map_equals_the_sites_map():
    """publish.py WRITTEN and lib/schema/common.ts WRITTEN_LANGUAGE must be the same table."""
    import re
    ts = (Path(__file__).resolve().parents[3] / "lib" / "schema" / "common.ts").read_text()
    body = ts[ts.index("const WRITTEN_LANGUAGE"):]
    body = body[:body.index("};")]
    pairs = re.findall(r'^\s*(?:"([^"]+)"|([A-Za-z]+)):\s*"([^"]+)",', body, flags=re.M)
    site = {(a or b): c for a, b, c in pairs}
    assert site == p.WRITTEN


# ---- link-only evidence (job 440): a link names the language AND a current year, the file was not opened ----

def link_row(i, cds, lang, year, link, kind="handbook", fmt="pdf", skipped=True, contains_notice=False):
    row = {"id": i, "districtCds": cds, "kind": kind, "languageClaimed": lang, "languageDetected": None,
           "schoolYear": year, "url": f"https://d.example/{i}", "format": fmt, "foundVia": "district-page",
           "checkedAt": "2026-12-13T10:00:00-08:00", "pdf": None}
    if skipped:
        row["checkSkipped"] = "robots"
    extra = {"id": i, "robotsOverride": skipped, "linkText": link, "pageUrl": "https://d.example/handbook",
             "yearSource": "link-text", "containsNotice": contains_notice}
    return row, extra


def run_link_case(crawl, raw, tmp_path, *pairs):
    rows = [json.loads(x) for x in (crawl / "notices.jsonl").read_text().splitlines()]
    extras = {json.loads(x)["id"]: json.loads(x) for x in (crawl / "notices.extra.jsonl").read_text().splitlines()}
    rows = [r for r in rows if r["districtCds"] != D2 and r["id"] != "a-es"]  # Alpha: English only. Beta: nothing opened.
    for row, extra in pairs:
        rows.append(row)
        extras[row["id"]] = extra
    (crawl / "notices.jsonl").write_text("\n".join(json.dumps(r) for r in rows) + "\n")
    (crawl / "notices.extra.jsonl").write_text("\n".join(json.dumps(e) for e in extras.values()) + "\n")
    out = tmp_path / "out"
    p.build(crawl, raw, out)
    return {(f["districtCds"], f["language"]): f for f in read(out, "findings")}, out


def test_link_with_language_and_current_year_is_found_link_only(crawl, raw, tmp_path):
    found, out = run_link_case(crawl, raw, tmp_path, link_row("a-es-link", D1, "Spanish", "2026-27", "Spanish 2026-27"))
    f = found[(D1, "Spanish")]
    assert (f["verdict"], f["evidenceBasis"]) == ("Found", "link-only")
    assert f["evidence"][0]["kind"] == "notice" and f["evidence"][0]["noticeId"] == "a-es-link"
    assert "file not opened" in f["evidence"][0]["text"] and "Spanish 2026-27" in f["evidence"][0]["text"]
    s = read(out, "manifest")["summary"]
    assert s["foundLinkOnly"] == 1 and s["found"] == s["foundOpened"] + s["foundLinkOnly"]


def test_opened_file_beats_link_only(crawl, raw, tmp_path):
    found, _ = run_link_case(crawl, raw, tmp_path, link_row("a-es-link", D1, "Spanish", "2026-27", "Spanish 2026-27"),
                             (notice("a-es-open", D1, "Spanish"), {"id": "a-es-open", "robotsOverride": False}))
    assert found[(D1, "Spanish")]["evidenceBasis"] == "opened"


def test_link_without_a_language_is_still_cant_tell(crawl, raw, tmp_path):
    row, extra = link_row("a-hb", D2, None, "2026-27", "Handbook")  # Beta has no opened notice at all
    found, _ = run_link_case(crawl, raw, tmp_path, (row, extra))
    f = found[(D2, "Spanish")]
    assert f["verdict"] == "Can't tell" and "evidenceBasis" not in f


def test_link_with_an_old_year_is_not_found(crawl, raw, tmp_path):
    found, _ = run_link_case(crawl, raw, tmp_path, link_row("a-old", D1, "Spanish", "2023-24", "Spanish 2023-24"))
    assert found[(D1, "Spanish")]["verdict"] != "Found"


def test_link_to_a_uniform_complaint_form_does_not_count(crawl, raw, tmp_path):
    found, _ = run_link_case(crawl, raw, tmp_path, link_row("a-ucp", D1, "Spanish", "2026-27", "UCP form 2026-27 Spanish", kind="uniform-complaint"))
    assert found[(D1, "Spanish")]["verdict"] != "Found"


def test_link_found_via_sitemap_has_no_page_link_so_it_does_not_count(crawl, raw, tmp_path):
    row, extra = link_row("a-map", D1, "Spanish", "2026-27", "")
    row["foundVia"] = "sitemap"
    found, _ = run_link_case(crawl, raw, tmp_path, (row, extra))
    assert found[(D1, "Spanish")]["verdict"] != "Found"


def test_opened_web_page_counts_only_when_the_year_came_from_the_link(crawl, raw, tmp_path):
    page, extra = link_row("a-page", D1, "Spanish", "2026-27", "Spanish 2026-27", fmt="html", skipped=False, contains_notice=True)
    found, _ = run_link_case(crawl, raw, tmp_path, (page, extra))
    assert found[(D1, "Spanish")]["evidenceBasis"] == "link-only"


def test_opened_web_page_whose_year_came_from_its_text_does_not_count(crawl, raw, tmp_path):
    page2, extra2 = link_row("a-page2", D1, "Spanish", "2026-27", "Spanish page", fmt="html", skipped=False, contains_notice=True)
    extra2["yearSource"] = "text"
    found2, _ = run_link_case(crawl, raw, tmp_path, (page2, extra2))
    assert found2[(D1, "Spanish")]["verdict"] != "Found"


def test_an_opened_pdf_with_an_unreadable_language_is_not_rescued_by_its_link(crawl, raw, tmp_path):
    pdf, extra = link_row("a-pdf", D1, "Spanish", "2026-27", "Spanish 2026-27", fmt="pdf", skipped=False)
    found, _ = run_link_case(crawl, raw, tmp_path, (pdf, extra))
    assert found[(D1, "Spanish")]["verdict"] != "Found"


def test_handbook_link_for_another_audience_does_not_count(crawl, raw, tmp_path):
    found, _ = run_link_case(crawl, raw, tmp_path, link_row("a-elp", D1, "Spanish", "2026-27", "26-27 ELP Parent Handbook (Spanish)"))
    assert found[(D1, "Spanish")]["verdict"] != "Found"


def test_handbook_link_for_a_program_does_not_count(crawl, raw, tmp_path):
    for i, text in enumerate(["2026-27 Extended-Learning Programs Handbook - Spanish", "2025/2026 Special Education Programs Student Handbook - Spanish",
                              "2026-2027 EDEP Parent Handbook (SPANISH).docx", "Spanish Dual Immersion Handbook 26-27"]):
        found, _ = run_link_case(crawl, raw, tmp_path / f"c{i}", link_row("a-prog", D1, "Spanish", "2026-27", text))
        assert found[(D1, "Spanish")]["verdict"] != "Found", text


# ---- AI-rigor (job 480): which answers rely on an AI label ----

def set_extra(crawl, i, **fields):
    extras = [json.loads(x) for x in (crawl / "notices.extra.jsonl").read_text().splitlines()]
    for e in extras:
        if e["id"] == i:
            e.update(fields)
    (crawl / "notices.extra.jsonl").write_text("\n".join(json.dumps(e) for e in extras) + "\n")


def test_found_that_needs_the_ai_school_year_is_ai_dependent(crawl, raw, tmp_path):
    # Alpha's Spanish notice got its 2026-27 year from the AI; code alone had no year, so it would not count.
    set_extra(crawl, "a-es", aiUsed=True, aiFields=["schoolYear"],
              codeOnly={"kind": "annual-parent-rights", "schoolYear": None, "languageDetected": "Spanish"})
    out = tmp_path / "out"
    m = p.build(crawl, raw, out)
    f = {(x["districtCds"], x["language"]): x for x in read(out, "findings")}
    assert f[(D1, "Spanish")]["verdict"] == "Found" and f[(D1, "Spanish")]["aiDependent"] is True
    assert f[(D1, "Chinese")]["aiDependent"] is False
    a_es = next(n for n in read(out, "notices") if n["id"] == "a-es")
    assert a_es["aiUsed"]["fields"] == ["language", "schoolYear"]
    s = m["summary"]
    assert (s["aiDependent"], s["aiDependentFound"], s["aiChangedSchoolYear"], s["aiChangedKind"]) == (1, 1, 1, 0)


def test_ai_label_that_changes_nothing_is_not_ai_dependent(crawl, raw, tmp_path):
    set_extra(crawl, "a-es", aiUsed=True, aiFields=[], codeOnly=None)
    out = tmp_path / "out"
    m = p.build(crawl, raw, out)
    assert all(x["aiDependent"] is False for x in read(out, "findings"))
    assert next(n for n in read(out, "notices") if n["id"] == "a-es")["aiUsed"]["fields"] == ["language"]
    assert m["summary"]["aiDependent"] == 0


def test_notice_only_the_ai_called_a_notice_drops_out_without_ai(crawl, raw, tmp_path):
    # codeOnly null: code alone filed it as "other". Without it Alpha has no current Spanish notice.
    set_extra(crawl, "a-es", aiUsed=True, aiFields=["kind"], codeOnly=None)
    out = tmp_path / "out"
    p.build(crawl, raw, out)
    f = {(x["districtCds"], x["language"]): x for x in read(out, "findings")}
    assert f[(D1, "Spanish")]["aiDependent"] is True
    assert next(n for n in read(out, "notices") if n["id"] == "a-es")["aiUsed"]["fields"] == ["kind", "language"]
