from fncrawl.classify import years_from_text, pick_year, pick_year_with_hints, kind_of
from fncrawl.keywords import years_in, languages_in


def test_full_school_year_spans_are_read():
    assert years_from_text("Annual Notification 2026-27") == ["2026-27"]
    assert years_from_text("School year 2025-2026 begins") == ["2025-26"]


def test_two_unrelated_years_are_not_a_school_year():
    assert years_from_text("2024-2030 plan") == []


def test_year_used_as_a_data_label_is_not_the_document_year():
    assert years_from_text("2025-26 LCAP Metrics overview") == []


def test_cover_page_year_beats_a_year_deep_in_the_text():
    year, source = pick_year("Parent Handbook 2026-27", "see also the 2023-24 report", [])
    assert (year, source) == ("2026-27", "text-cover")


def test_link_year_is_used_when_the_text_has_none():
    assert pick_year_with_hints("no years here", "", ["2025-26"]) == ("2025-26", "link-text")


def test_link_year_beats_a_reference_year_found_only_deeper_in_the_text():
    first = "x" * 2000 + " 2022-23 "
    year, source = pick_year_with_hints(first, "", ["2026-27"])
    assert (year, source) == ("2026-27", "link-text")


def test_short_years_in_link_text():
    assert years_in("Handbook 26-27") == ["2026-27"]
    assert years_in("Handbook 26-30") == []


def test_kind_handbook_from_link_text():
    kind, _, _ = kind_of("student rules " * 30, "Parent and Student Handbook", "https://d.example/a.pdf", "Welcome", pages=40)
    assert kind == "handbook"


def test_kind_annual_notice_from_first_page_code_citation():
    kind, _, contains = kind_of("Education Code 48980 requires...", "Forms", "https://d.example/a.pdf", "Notice under EC 48980", pages=6)
    assert (kind, contains) == ("annual-parent-rights", True)


def test_kind_uniform_complaint():
    kind, _, _ = kind_of("complaint steps", "Uniform Complaint Procedures", "https://d.example/ucp.pdf", "Complaints", pages=4)
    assert kind == "uniform-complaint"


def test_kind_other_for_a_menu():
    kind, _, _ = kind_of("lunch menu for may", "May Menu", "https://d.example/menu.pdf", "Lunch menu", pages=2)
    assert kind == "other"


def test_short_handbook_title_with_few_pages_is_not_a_handbook():
    kind, _, _ = kind_of("one page", "Handbook sign-off", "https://d.example/s.pdf", "Sign off", pages=2)
    assert kind != "handbook"


def test_language_named_in_link_text_or_url():
    assert languages_in("Spanish version") == ["es"]
    assert "vi" in languages_in("https://d.example/notice_vietnamese.pdf")
