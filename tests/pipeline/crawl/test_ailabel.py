import stat
from fncrawl import ailabel


def fake_claude(tmp_path, body):
    p = tmp_path / "claude"
    p.write_text("#!/bin/sh\ncat >/dev/null\n" + body)
    p.chmod(p.stat().st_mode | stat.S_IEXEC)
    return str(p)


ROW = dict(url="https://d.example/handbook.pdf", link_text="Handbook", page_url="https://d.example/p", first_text="text", fetched=True, format="pdf",
           languages=["en"], lang_primary="en", kind="handbook", school_year=None)


def test_missing_claude_binary_means_no_label_not_a_crash(tmp_path, monkeypatch):
    monkeypatch.setattr(ailabel, "CLAUDE", str(tmp_path / "nope"))
    out = ailabel.ask(ROW)
    assert out["parsed"] is None and out["answer"] == ""


def test_claude_that_crashes_gives_no_label(tmp_path, monkeypatch):
    monkeypatch.setattr(ailabel, "CLAUDE", fake_claude(tmp_path, "echo boom >&2\nexit 3\n"))
    assert ailabel.ask(ROW)["parsed"] is None


def test_claude_that_answers_with_junk_gives_no_label(tmp_path, monkeypatch):
    monkeypatch.setattr(ailabel, "CLAUDE", fake_claude(tmp_path, "echo 'I cannot help with that'\n"))
    assert ailabel.ask(ROW)["parsed"] is None


def test_good_answer_is_parsed_and_logged_with_prompt(tmp_path, monkeypatch):
    monkeypatch.setattr(ailabel, "CLAUDE", fake_claude(tmp_path, 'echo \'{"is_annual_notice": true, "kind": "handbook", "language": "Spanish", "school_year": "2026-27"}\'\n'))
    out = ailabel.ask(ROW)
    assert out["parsed"]["language"] == "Spanish" and "Handbook" in out["prompt"] and out["url"] == ROW["url"]


def test_row_is_unchanged_when_the_ai_failed():
    out = ailabel.apply(ROW, dict(url=ROW["url"], parsed=None))
    assert out["ai"] is None and out["school_year"] is None and "language_verdict" not in out
    assert ailabel.apply(ROW, None)["ai"] is None


def test_ai_agreeing_with_code_is_agree():
    out = ailabel.apply(ROW, dict(parsed=dict(language="English", school_year="2026-27", is_annual_notice=True, kind="handbook")))
    assert out["language_verdict"] == "agree" and out["school_year"] == "2026-27" and out["year_source"] == "ai"


def test_ai_disagreeing_with_code_makes_language_cant_tell():
    out = ailabel.apply(ROW, dict(parsed=dict(language="Spanish")))
    assert out["language_verdict"] == "Can't tell"


def test_ai_cannot_overwrite_a_year_code_already_found():
    out = ailabel.apply({**ROW, "school_year": "2025-26"}, dict(parsed=dict(language="English", school_year="2026-27")))
    assert out["school_year"] == "2025-26"


def test_ai_year_that_is_not_a_school_year_is_ignored():
    out = ailabel.apply(ROW, dict(parsed=dict(language="English", school_year="2023-26")))
    assert out["school_year"] is None


def test_ai_only_asked_when_code_cannot_settle_it():
    assert ailabel.needs_ai({**ROW, "school_year": "2026-27"}) == []
    assert "no-year" in ailabel.needs_ai(ROW)
    assert "no-language" in ailabel.needs_ai({**ROW, "languages": [], "school_year": "2026-27"})
