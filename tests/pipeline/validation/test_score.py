"""Tests for the R2 validation study: the Wilson range, and that the drawn sample is the one that was committed."""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "bench" / "validation"))
import score  # noqa: E402


def test_wilson_matches_reference_values():
    assert score.wilson(0, 10) == [0.0, 27.8]
    assert score.wilson(10, 10) == [72.2, 100.0]
    assert score.wilson(5, 10) == [23.7, 76.3]
    assert score.wilson(1, 0) is None


def test_sample_is_120_pairs_with_the_quota_and_no_repeat_pair():
    s = json.loads((ROOT / "bench" / "validation" / "sample-r2.json").read_text())
    items = s["items"]
    assert len(items) == 120
    assert Counter(i["verdict"] for i in items) == Counter(s["quota"])
    assert len({(i["districtCds"], i["language"]) for i in items}) == 120


def test_sample_verdicts_match_the_published_findings_they_were_drawn_from():
    findings = {(f["districtCds"], f["language"]): f["verdict"]
                for f in json.loads((ROOT / "public-data" / "live" / "findings.json").read_text())}
    # The sample was drawn before the handbook + school-site search (docs/HANDBOOK-SEARCH.md). That search re-read the
    # "Not found online" pairs and may move one of them; only those pairs are allowed to differ from the drawn verdict.
    searched = set(json.loads((ROOT / "pipeline" / "handbook" / "results" / "handbook-search.json").read_text()))
    for i in json.loads((ROOT / "bench" / "validation" / "sample-r2.json").read_text())["items"]:
        now = findings[(i["districtCds"], i["language"])]
        if now != i["verdict"]:
            assert i["verdict"] == "Not found online" and i["districtCds"] in searched, i


def test_blind_input_never_holds_a_verdict_or_evidence():
    # The reader's input file is written next to the sample; check the writer only passes the five allowed keys.
    src = (ROOT / "bench" / "validation" / "make_sample.py").read_text()
    assert '("id", "district", "county", "siteUrl", "language")' in src


def _rows():
    import csv
    with (ROOT / "data" / "validation" / "r2.csv").open(encoding="utf-8", newline="") as h:
        return list(csv.DictReader(h))


def test_summary_matches_a_fresh_recount_of_r2_csv():
    summary = json.loads((ROOT / "data" / "validation" / "r2-summary.json").read_text())
    rows = _rows()
    assert len(rows) == 120
    for key, verdict in (("found", "Found"), ("notFound", "Not found online")):
        c = Counter(r["agreement"] for r in rows if r["verdict"] == verdict)
        s = summary[key]
        assert (s["agree"], s["disagree"], s["unsettled"]) == (c["agree"], c["disagree"], c["unsettled"])
        assert s["wilson95"] == score.wilson(c["agree"], c["agree"] + c["disagree"])
        assert s["precisionPct"] == round(100 * c["agree"] / (c["agree"] + c["disagree"]), 1)


def test_agreement_follows_the_reader_answer_rule():
    for r in _rows():
        if r["verdict"] == "Can't tell":
            assert r["agreement"] == "n/a"
        elif r["readerAnswer"] == "CANT_CHECK":
            assert r["agreement"] == "unsettled"
        elif r["readerAnswer"] == "YES" and r["readerBasis"] == "unverified":
            assert r["agreement"] == "unsettled"
        elif (r["verdict"] == "Found") == (r["readerAnswer"] == "YES"):
            assert r["agreement"] == "agree"
        else:
            assert r["agreement"] == "disagree"


def test_opened_verified_needs_a_current_year_from_the_refetch_not_the_readers_own_claim():
    src = (ROOT / "bench" / "validation" / "score.py").read_text()
    assert 'bool(CURRENT & {a.get("year")})' not in src


def test_blind_input_file_has_only_the_five_allowed_keys_when_present():
    f = Path.home() / "Hackathons" / "_data" / "fairnotice" / "bench" / "validation-input-r2.json"
    if not f.exists():
        return
    data = json.loads(f.read_text())
    items = data["items"] if isinstance(data, dict) else data
    assert items and all(set(i) == {"id", "district", "county", "siteUrl", "language"} for i in items)
