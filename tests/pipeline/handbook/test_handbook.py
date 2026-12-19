import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "pipeline" / "handbook"))
sys.path.insert(0, str(ROOT / "pipeline" / "threshold"))
sys.path.insert(0, str(ROOT / "pipeline" / "publish"))
import apply as ap  # noqa: E402
import publish as p  # noqa: E402
import rules  # noqa: E402

CDS = "0100001" + "0000000"


def doc(**kw):
    base = {"url": "https://d.example/x.pdf", "where": "district", "sourcePage": "https://d.example/p", "linkText": "Annual notice (Spanish)",
            "format": "pdf", "fetched": True, "robotsBlocked": False, "reason": None, "kind": "annual-parent-rights",
            "schoolYear": "2026-27", "languages": ["es"], "containsNotice": True}
    return {**base, **kw}


def test_current_spanish_annual_notice_counts():
    assert rules.judge(doc(), "Spanish")[0] == "counts"


def test_old_year_is_only_a_near_miss():
    assert rules.judge(doc(schoolYear="2023-24"), "Spanish")[0] == "near-miss"


def test_handbook_without_the_notice_inside_does_not_count():
    assert rules.judge(doc(kind="handbook", containsNotice=False), "Spanish")[0] == "near-miss"


def test_handbook_with_the_notice_inside_counts_and_is_labelled_handbook():
    d = doc(kind="handbook")
    assert rules.judge(d, "Spanish")[0] == "counts"
    assert rules.where_found(d) == "handbook"


def test_english_file_does_not_count_for_spanish():
    assert rules.judge(doc(languages=["en"]), "Spanish")[0] == "no"


def test_file_that_was_not_opened_never_counts():
    status, why = rules.judge(doc(fetched=False, robotsBlocked=True), "Spanish")
    assert status == "near-miss" and "robots" in why


def test_school_site_label():
    assert rules.where_found(doc(where="school")) == "school site"


def test_apply_makes_a_notice_row_only_for_counting_files():
    search = {CDS: {"languages": ["Spanish"], "units": [], "docs": [doc(), doc(url="https://d.example/old.pdf", schoolYear="2022-23")]}}
    report, rows = ap.run(search)
    assert len(rows) == 1 and rows[0]["url"] == "https://d.example/x.pdf"
    assert len(report[f"{CDS}|Spanish"]["nearMisses"]) == 1


def test_found_where_prefers_district_page_then_handbook_then_school_site():
    n = lambda **k: {"foundVia": "district-page", "kind": "annual-parent-rights", **k}  # noqa: E731
    assert p.found_where([n(foundVia="school-page"), n(kind="handbook"), n()]) == "district page"
    assert p.found_where([n(foundVia="school-page"), n(kind="handbook")]) == "handbook"
    assert p.found_where([n(foundVia="school-page", kind="handbook")]) == "school site"


def test_handbook_notice_file_is_merged_by_publish(tmp_path):
    (tmp_path / "notices.jsonl").write_text(json.dumps({"id": "a", "districtCds": CDS}) + "\n")
    (tmp_path / "notices.handbook.jsonl").write_text(
        json.dumps({"id": "a", "districtCds": CDS}) + "\n" + json.dumps({"id": "b", "districtCds": CDS}) + "\n")
    rows, _, _ = p.load_notices(tmp_path)
    assert [r["id"] for r in rows] == ["a", "b"]


def test_make_finding_found_carries_where_it_was_found():
    n = {"id": "h1", "districtCds": CDS, "kind": "handbook", "languageClaimed": "Spanish", "languageDetected": "Spanish",
         "schoolYear": "2026-27", "url": "https://d.example/h.pdf", "format": "pdf", "foundVia": "school-page", "containsNotice": True}
    f = p.make_finding(CDS, "Spanish", {"site_verified": True}, [n])
    assert f["verdict"] == "Found" and f["foundWhere"] == "school site"


def test_unopened_file_whose_link_names_the_language_is_reported_for_the_health_gate():
    private = doc(url="https://docs.google.com/document/d/x/edit", fetched=False, reason="http 401", kind=None, schoolYear=None, languages=[],
                  linkText="Parent/Student Handbook - SPAN")
    other = doc(url="https://d.example/y.pdf", fetched=False, reason="http 403", linkText="Bus routes", kind=None, schoolYear=None, languages=[])
    out = ap.unopened_items({CDS: {"languages": ["Spanish"], "units": [], "docs": [private, other]}})
    assert list(out) == ["0100001"]
    assert [i["url"] for i in out["0100001"]["unopened"]] == [private["url"]]


def test_health_handbook_file_adds_unopened_files_to_the_district_health(tmp_path):
    (tmp_path / "health.json").write_text(json.dumps({"0100001": {"recorded": True, "unopened": []}}))
    (tmp_path / "health.handbook.json").write_text(json.dumps({"0100001": {"unopened": [{"linkText": "Handbook - SPAN", "languages": ["Spanish"], "years": []}]}}))
    health = p.load_health(tmp_path)
    assert health[CDS]["unopened"][0]["linkText"] == "Handbook - SPAN"
    assert p.notfound_blocker("Spanish", [], {}, health[CDS])
