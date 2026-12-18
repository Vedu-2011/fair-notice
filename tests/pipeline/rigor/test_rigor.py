"""Tests for the rigor check's statistics, sampling and builder (pure functions; no crawl data needed)."""
import math
import random
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "pipeline" / "rigor"))
sys.path.insert(0, str(ROOT / "bench" / "rigor"))
import build  # noqa: E402
import reader  # noqa: E402
import sample  # noqa: E402
import stats  # noqa: E402


def test_wilson_matches_reference_values():
    # 573 of 578 and 0 of 10 / 10 of 10 checked against the closed-form Wilson score formula
    assert stats.wilson(573, 578) == [98.0, 99.6]
    assert stats.wilson(0, 10) == [0.0, 27.8]
    assert stats.wilson(10, 10) == [72.2, 100.0]
    assert stats.wilson(5, 10) == [23.7, 76.3]


def test_wilson_empty_is_none_and_interval_contains_estimate():
    assert stats.wilson(0, 0) is None
    for k, n in [(1, 3), (50, 100), (99, 100), (7, 7)]:
        lo, hi = stats.wilson(k, n)
        assert lo <= 100 * k / n <= hi


def test_kappa_perfect_and_chance_and_known_value():
    assert stats.cohen_kappa([("a", "a"), ("b", "b"), ("a", "a"), ("b", "b")]) == 1.0
    # raters disagree every time on a balanced set -> kappa -1
    assert stats.cohen_kappa([("a", "b"), ("b", "a")]) == -1.0
    # textbook example: 20 agree-yes, 5 yes/no, 10 no/yes, 15 agree-no -> po .7, pe .5, kappa .4
    pairs = [("y", "y")] * 20 + [("y", "n")] * 5 + [("n", "y")] * 10 + [("n", "n")] * 15
    assert stats.cohen_kappa(pairs) == 0.4


def test_kappa_undefined_cases():
    assert stats.cohen_kappa([]) is None
    assert stats.cohen_kappa([("a", "a"), ("a", "a")]) is None  # no variation, chance agreement is 1


def test_agreement_counts_both_cant_tell_but_both_answered_ignores_it():
    pairs = [("en", "en"), ("en", "es"), (None, None), ("es", None)]
    a = stats.agreement(pairs)
    assert (a["n"], a["agree"], a["agreementPct"]) == (4, 2, 50.0)
    assert (a["bothAnswered"], a["bothAgree"], a["bothAgreementPct"]) == (2, 1, 50.0)


def test_confusion_table_rows_are_first_reader_columns_are_second():
    pairs = [("en", "en"), ("en", "es"), ("es", "es"), (None, "en")]
    c = stats.confusion(pairs)
    assert c["rows"]["en"] == {"en": 1, "es": 1}
    assert c["rows"][stats.NO_ANSWER] == {"en": 1}
    assert sum(sum(r.values()) for r in c["rows"].values()) == len(pairs)


def test_confusion_groups_rare_labels():
    c = stats.confusion([("en", "en")] * 5 + [("zz", "en")], min_total=2)
    assert "(other)" in c["labels"] and "zz" not in c["labels"]


def test_correctness_skips_documents_where_text_cannot_decide():
    r = stats.correctness([("en", "en"), ("es", "en"), ("en", None)])
    assert (r["n"], r["match"], r["matchPct"]) == (2, 1, 50.0)


def _rows(counts):
    rows = []
    for lang, k in counts.items():
        rows += [dict(lab=dict(url=f"https://x/{lang}/{i}", parsed=dict(language=lang))) for i in range(k)]
    return rows


def test_draw_is_seeded_and_every_language_appears():
    rows = _rows({"english": 400, "spanish": 80, "samoan": 1, "hmong": 3})
    a = sample.draw(rows, 100, seed=1)
    b = sample.draw(rows, 100, seed=1)
    assert [r["lab"]["url"] for r in a] == [r["lab"]["url"] for r in b]
    assert len(a) == 100 and len({r["lab"]["url"] for r in a}) == 100
    langs = {r["lab"]["parsed"]["language"] for r in a}
    assert langs == {"english", "spanish", "samoan", "hmong"}
    assert [r["lab"]["url"] for r in a] != [r["lab"]["url"] for r in sample.draw(rows, 100, seed=2)]


def test_draw_takes_everything_when_sample_is_bigger_than_frame():
    rows = _rows({"english": 5})
    assert len(sample.draw(rows, 50, seed=1)) == 5


def test_language_of_handles_missing_language():
    assert sample.language_of(dict(lab=dict(parsed=dict(language=None)))) == sample.NO_LANGUAGE
    assert sample.language_of(dict(lab=dict(parsed=None))) == sample.NO_LANGUAGE
    assert sample.language_of(dict(lab=dict(parsed=dict(language=" Spanish ")))) == "spanish"


def test_parse_answers_keeps_only_valid_lines_for_asked_ids():
    good = '{"id":"a","doc_type":"other","parent_rights_notice":false,"language":null,"school_year":null,"confidence":"low","note":"x"}'
    out = reader.parse_answers("Sure!\n```\n" + good + '\n{"id":"zzz","doc_type":"other","parent_rights_notice":false}\n'
                               '{"id":"a","doc_type":"bogus","parent_rights_notice":true}\nnot json {\n```', {"a"})
    assert list(out) == ["a"] and out["a"]["doc_type"] == "other"


def test_reader_prompt_never_contains_first_labels():
    batch = [dict(id="a", link="L", fname="f.pdf", page="https://p", text="t" * 5000)]
    p = reader.build_prompt(batch)
    assert "is_annual_notice" not in p and "t" * 1300 not in p


def _row(i, first, second, code=None, url=None):
    base = dict(language=None, kind=None, schoolYear=None, notice=False)
    return dict(id=i, url=url or f"https://d/{i}", first={**base, **first}, second={**base, **second}, confidence="high",
                code={**base, **(code or {})})


def test_pick_examples_is_seeded_capped_and_only_disagreements():
    rows = [_row(f"{i:03d}", dict(language="english", kind="other"), dict(language="spanish", kind="handbook")) for i in range(40)]
    rows += [_row(f"s{i}", dict(language="english"), dict(language="english")) for i in range(10)]
    a = build.pick_examples(rows)
    assert a == build.pick_examples(rows)
    assert len(a) == build.EXAMPLE_COUNT
    assert all(e["firstReader"] != e["secondReader"] for e in a)
    assert {e["field"] for e in a} >= {"language", "kindOfDocument"}


def test_text_checks_only_count_documents_where_the_text_decides():
    rows = [_row("1", dict(language="english"), dict(language="english"), dict(language="english")),
            _row("2", dict(language="spanish"), dict(language="english"), dict(language="english")),
            _row("3", dict(language="spanish"), dict(language="spanish"), dict(language=None))]
    t = build.text_checks(rows)["language"]
    assert t["documentsWhereTextDecides"] == 2
    assert t["firstReaderMatchesText"]["match"] == 1 and t["secondReaderMatchesText"]["match"] == 2
    assert t["bothMatchText"]["match"] == 1


def test_build_output_has_the_promised_fields_and_no_document_text():
    rows = [_row(str(i), dict(language="english", kind="other", schoolYear="2025-26"),
                 dict(language="english" if i % 4 else "spanish", kind="other", schoolYear="2025-26")) for i in range(40)]
    sm = dict(seed=7, n=41, frame=100, floor=5, languagesInSample=2, languagesInFrame=2)
    out = build.build(sm, rows, ["missing"], {"https://d/1"}, {"1", "2"})
    for key in ("n", "seed", "generatedAt", "fields", "examples", "limits", "textChecks", "publishedDocuments"):
        assert key in out
    assert out["n"] == 40 and out["notRead"] == 1
    lang = out["fields"]["language"]
    assert lang["agree"] == 30 and lang["wilson95"][0] < 75.0 < lang["wilson95"][1] and lang["confusion"]["labels"]
    assert "AI" in out["limits"] and "human" in out["limits"]
    assert out["publishedDocuments"]["n"] == 1
    assert math.isclose(out["fields"]["kindOfDocument"]["agreementPct"], 100.0)


def test_chinese_spellings_count_as_one_language():
    assert build.merge_variants(dict(language="traditional chinese", kind="other"))["language"] == "chinese"
    assert build.merge_variants(dict(language="chinese", kind="other"))["language"] == "chinese"
    assert build.merge_variants(dict(language=None))["language"] is None
    assert build.merge_variants(dict(language="spanish"))["language"] == "spanish"


def test_rerun_never_reuses_an_answers_file_name(tmp_path, monkeypatch):
    monkeypatch.setattr(reader, "RIGOR", tmp_path)
    (tmp_path / "answers-new-000.jsonl").write_text("{}\n")
    (tmp_path / "answers-new-003.jsonl").write_text("{}\n")
    first = reader.next_answers_file()
    assert first.name not in {"answers-new-000.jsonl", "answers-new-003.jsonl"}
    first.write_text("{}\n")
    assert reader.next_answers_file() != first
