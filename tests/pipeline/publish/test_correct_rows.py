"""correct_rows.py: a wrong answer is put right, the counts follow the files, and a second run changes nothing."""
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "pipeline" / "publish"))
import correct_rows as cr  # noqa: E402

CORRECTIONS = json.loads((ROOT / "pipeline" / "publish" / "corrections-dec25.json").read_text(encoding="utf-8"))
FILES = ("manifest", "districts", "language-needs", "notices", "findings", "pdfua-rules")


def before(tmp_path):
    """The live files with the Dec 25 corrections taken back out."""
    for name in FILES:
        shutil.copy(cr.LIVE / f"{name}.json", tmp_path / f"{name}.json")
    added = {cr.notice_id(r["notice"]["districtCds"], r["notice"]["url"]) for r in CORRECTIONS["notices"]}
    cr.write(tmp_path, "notices", [n for n in cr.read(tmp_path, "notices") if n["id"] not in added])
    findings = cr.read(tmp_path, "findings")
    for f in findings:
        if any((f["districtCds"], f["language"]) == (a["districtCds"], a["language"]) for a in CORRECTIONS["answers"]):
            f.update(verdict="Not found online", reason="x", evidence=[])
            f.pop("evidenceBasis", None)
    cr.write(tmp_path, "findings", findings)
    manifest = cr.read(tmp_path, "manifest")
    manifest["sources"] = [s for s in manifest["sources"] if s != CORRECTIONS["source"]]
    cr.write(tmp_path, "manifest", manifest)
    return tmp_path


def test_live_summary_is_backed_by_the_files():
    assert cr.unbacked(cr.LIVE) == {}


def test_two_answers_move_from_not_found_to_found(tmp_path):
    d = before(tmp_path)
    old = cr.recount(cr.read(d, "manifest"), cr.read(d, "notices"), cr.read(d, "findings"), d)[0]
    new = cr.correct(CORRECTIONS, d)["summary"]
    assert new["found"] == old["found"] + 2
    assert new["notFoundOnline"] == old["notFoundOnline"] - 2
    assert new["cantTell"] == old["cantTell"]
    assert cr.read(d, "findings") == cr.read(cr.LIVE, "findings")
    assert cr.read(d, "notices") == cr.read(cr.LIVE, "notices")


def test_second_run_changes_nothing(tmp_path):
    d = before(tmp_path)
    cr.correct(CORRECTIONS, d)
    first = {n: (d / f"{n}.json").read_bytes() for n in FILES}
    cr.correct(CORRECTIONS, d)
    assert first == {n: (d / f"{n}.json").read_bytes() for n in FILES}


def test_a_copy_found_by_a_later_crawl_drops_the_hand_written_reason(tmp_path):
    d = before(tmp_path)
    cds, own = "19649980000000", "https://www.example.org/spanish-notice.pdf"
    row = next(r["notice"] for r in CORRECTIONS["notices"] if r["notice"]["districtCds"] == cds)
    cr.write(d, "notices", [*cr.read(d, "notices"), {"id": cr.notice_id(cds, own), **row, "url": own, "foundVia": "district-page"}])
    findings = cr.read(d, "findings")
    old = next(f for f in findings if (f["districtCds"], f["language"]) == (cds, "Spanish"))
    old.update(verdict="Found", aiDependent=True)
    cr.write(d, "findings", findings)
    cr.correct(CORRECTIONS, d)
    new = next(f for f in cr.read(d, "findings") if (f["districtCds"], f["language"]) == (cds, "Spanish"))
    assert own in [e["url"] for e in new["evidence"]]
    assert "own website" not in new["reason"]
    assert new["aiDependent"] is True
