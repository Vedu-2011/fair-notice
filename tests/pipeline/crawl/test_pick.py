from fncrawl.pick import rank, best_per_language, doc_row, link_only_row, robots_mode, CURRENT


def row(**kw):
    base = dict(url="https://d.example/a.pdf", kind="annual-parent-rights", format="pdf", pages=10, school_year="2026-27", lang_primary="en",
                languages=["en"], contains_notice=True, language_verdict="agree")
    return {**base, **kw}


def test_current_year_beats_older_year():
    assert rank(row(school_year="2026-27")) < rank(row(school_year="2023-24"))


def test_2026_27_beats_2025_26():
    assert CURRENT[0] == "2026-27" and rank(row(school_year="2026-27")) < rank(row(school_year="2025-26"))


def test_best_per_language_picks_the_current_notice_for_each_language():
    old = row(url="https://d.example/old.pdf", school_year="2024-25")
    new = row(url="https://d.example/new.pdf")
    es = row(url="https://d.example/es.pdf", lang_primary="es", languages=["es"])
    best = best_per_language([old, new, es])
    assert best["en"]["url"].endswith("new.pdf") and best["es"]["url"].endswith("es.pdf")


def test_uniform_complaint_is_not_a_notice():
    assert best_per_language([row(kind="uniform-complaint")]) == {}


def test_language_the_ai_and_code_dont_agree_on_is_left_out():
    assert best_per_language([row(language_verdict="Can't tell")]) == {}


def test_robots_mode_defaults_to_honor_and_rejects_nonsense():
    assert robots_mode() == "honor"
    assert robots_mode("ALL") == "all"
    try:
        robots_mode("ignore")
    except ValueError:
        return
    raise AssertionError("bad mode accepted")


def test_link_only_row_keeps_only_link_evidence():
    r = dict(url="https://files.example/Annual_Notification_2026-27_Spanish.pdf", robots_override=True, text_chars=999, first_text="SECRET TEXT",
             pdf=dict(tagged=True), lang_primary="en", ai=dict(language="English"))
    c = dict(link_text="Annual Notification 2026-27 (Spanish)", page_url="https://d.example/parents", lang_hints=["es"], kind="pdf")
    out = link_only_row(r, c)
    assert out["kind"] == "annual-parent-rights" and out["school_year"] == "2026-27" and out["languages"] == ["es"]
    assert out["robots_skipped"] is True and out["language_verdict"] == "Can't tell"
    for leaked in ("first_text", "pdf", "ai", "text_chars", "local_pdf"):
        assert leaked not in out


def test_link_only_row_with_a_menu_link_is_other():
    out = link_only_row(dict(url="https://x.example/lunch.pdf"), dict(link_text="Lunch menu", kind="pdf"))
    assert out["kind"] == "other"
