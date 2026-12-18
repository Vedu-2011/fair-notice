"""Recompute the hero facts from the published notices.json (no publish.py code) and compare with the manifest."""
import json
from pathlib import Path

LIVE = Path(__file__).resolve().parents[3] / "public-data" / "live"
YEARS = {"2026-27", "2025-26"}


def test_hero_numbers_match_notices():
    m = json.loads((LIVE / "manifest.json").read_text())["summary"]
    notices = json.loads((LIVE / "notices.json").read_text())
    rights = [n for n in notices if n["kind"] == "annual-parent-rights"]
    pdfs = [n["pdf"] for n in rights if n["pdf"]]
    tested = [p for p in pdfs if p.get("verapdf")]
    current = {n["districtCds"] for n in notices if not n.get("checkSkipped") and n["schoolYear"] in YEARS
               and (n["kind"] == "annual-parent-rights" or (n["kind"] == "handbook" and n.get("containsNotice") is not False))}
    assert m["heroPdfsChecked"] == len(pdfs)
    assert m["heroPdfsTagged"] == sum(1 for p in pdfs if p["tagged"])
    assert m["heroPdfsTitled"] == sum(1 for p in pdfs if p["titleSet"])
    assert m["heroPdfsLangSet"] == sum(1 for p in pdfs if p["langSet"])
    assert m["heroPdfsThreeChecks"] == sum(1 for p in pdfs if p["tagged"] and p["titleSet"] and p["langSet"])
    assert m["heroPdfUaTested"] == len(tested)
    assert m["heroPdfUaPassed"] == sum(1 for p in tested if p["verapdf"]["passed"])
    assert m["heroSkippedRobots"] == sum(1 for n in rights if n.get("checkSkipped") == "robots")
    assert m["districtsWithCurrentNotice"] == len(current)


def test_pdfua_rules_cover_the_same_pdfs_as_the_hero_number():
    """/method's "most common failed rules" must be counted over the same PDFs as the home page's PDF/UA number."""
    m = json.loads((LIVE / "manifest.json").read_text())["summary"]
    rules = json.loads((LIVE / "pdfua-rules.json").read_text())
    assert rules["tested"] == m["heroPdfUaTested"]
    assert m["pdfUaRulesTested"] == m["heroPdfUaTested"]
