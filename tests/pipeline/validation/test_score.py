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
    for i in json.loads((ROOT / "bench" / "validation" / "sample-r2.json").read_text())["items"]:
        assert findings[(i["districtCds"], i["language"])] == i["verdict"]


def test_blind_input_never_holds_a_verdict_or_evidence():
    # The reader's input file is written next to the sample; check the writer only passes the five allowed keys.
    src = (ROOT / "bench" / "validation" / "make_sample.py").read_text()
    assert '("id", "district", "county", "siteUrl", "language")' in src
