"""One test per cause of a wrong "Not found online" (see bench/notfound-causes.md). Made-up pages and files only."""
import csv, hashlib, json
from selectolax.lexbor import LexborHTMLParser
from fncrawl import export
from fncrawl.classify import kind_of, STRONG_NOTICE
from fncrawl.keywords import link_scores
from fncrawl.links import extract_links, norm_url, doc_tab
from fncrawl.paths import ROOT


# A. Spanish notice titles reach the link filter
def test_a_spanish_rights_and_responsibilities_title_is_a_notice_link():
    notice, _ = link_scores("Derechos Y Responsabilidades de los Padres y Estudiantes 2026-2027", "https://drive.google.com/file/d/abc/view")
    assert notice > 0


def test_a_parent_notifications_packet_title_is_a_notice_link():
    assert link_scores("2026-2027 First Day Packet with Parent Notifications (Spanish)", "https://drive.google.com/file/d/abc/view")[0] > 0


def test_a_plain_school_menu_link_is_still_not_a_notice_link():
    assert link_scores("Lunch menu for May", "https://d.example/menu.pdf")[0] == 0


# A2. A packet titled "Parent Notifications" counts as the annual notice only when the text holds the notice
def test_packet_with_parent_notifications_title_is_the_annual_notice_when_the_text_has_it():
    text = "Education Code 48980 notice. " + "filler " * 200
    kind, _, contains = kind_of(text, "2026-2027 First Day Packet with Parent Notifications (Spanish)", "https://d.example/a.pdf", text[:1500], pages=56)
    assert contains and kind == "annual-parent-rights"


def test_packet_title_alone_is_not_enough():
    text = "Welcome back! Bus times and lunch prices. " * 50
    kind, _, contains = kind_of(text, "First Day Packet with Parent Notifications", "https://d.example/a.pdf", text[:1500], pages=9)
    assert not contains and kind != "annual-parent-rights"


# B. a link pasted twice
def test_b_malformed_href_is_repaired():
    html = '<a href="http://%20https//online.flippingbook.com/view/11294299/">District Parent / Student Handbook Spanish 2026-2027</a>'
    (url, text), = extract_links(LexborHTMLParser(html), "https://d.example/handbook")
    assert url == "https://online.flippingbook.com/view/11294299/" and "Spanish" in text


def test_b_a_normal_href_is_not_touched():
    (url, _), = extract_links(LexborHTMLParser('<a href="/files/a.pdf">a</a>'), "https://d.example/x")
    assert url == "https://d.example/files/a.pdf"


# C. Spanish handbook headings count as notice sections
def test_c_spanish_handbook_headings_reach_three_hits():
    text = ("NOTIFICACIONES ANUALES A PADRES Y DERECHOS LEGALES ... Notificación anual y oportunidades de revisión ... "
            "Derechos de los Padres ... ANUAL PARA PADRES/ESTUDIANTES ")
    assert len(STRONG_NOTICE.findall(text)) >= 3
    kind, strong, contains = kind_of(text + "x " * 500, "Parent Student Handbook 2026-2027 Spanish", "https://d.example/h.pdf", text[:1500], pages=43)
    assert contains and kind == "handbook"


def test_c_a_spanish_lunch_menu_has_no_notice_hits():
    assert STRONG_NOTICE.findall("Menú del almuerzo. Derechos de autor. Notificación de cierre.") == []


# D. one file in two languages is a posted copy in both
CDS = "9900002"
URL = "https://d.example/files/Annual_Parent_Notice_English_Spanish_2025-26.pdf"


def setup_bilingual(shares):
    (ROOT / "candidates").mkdir(exist_ok=True); (ROOT / "docs_cache").mkdir(exist_ok=True)
    with open(ROOT / "districts.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["cds", "name", "enrollment", "site_url", "site_verified"]); w.writeheader()
        w.writerow(dict(cds=CDS, name="Two Tongues Unified", enrollment="5000", site_url="https://d.example", site_verified="yes"))
    cands = [dict(url=URL, link_text="Annual Parent Notice - English & Spanish", page_url="https://d.example/p", notice_score=2, lang_hints=["en", "es"], kind="pdf", found_via="district-page")]
    (ROOT / "candidates" / f"{CDS}.json").write_text(json.dumps(dict(cds=CDS, name="Two Tongues Unified", pages_fetched=9, error="", candidates=cands)))
    row = dict(url=URL, fetched=True, format="pdf", pages=8, kind="annual-parent-rights", school_year="2025-26", contains_notice=True, strong_hits=5, lang_hints=[],
               fetched_at="2026-12-12T10:00:00-08:00", pdf=dict(readable=True, pages=8, tagged=True, has_text=True, lang="en", title="x"),
               lang_primary="en", languages=[k for k, v in shares.items() if v >= 0.15], lang_shares=shares, language_verdict="code-only", robots_override=False)
    (ROOT / "docs_cache" / (hashlib.sha1(URL.encode()).hexdigest() + ".json")).write_text(json.dumps(row))


def test_d_bilingual_file_gets_a_row_per_language_and_pdf_checks_once():
    setup_bilingual({"en": 0.56, "es": 0.37, "zh": 0.07})
    ns = export.build("honor", [CDS], {})["notices"]
    assert sorted(n["languageDetected"] for n in ns) == ["English", "Spanish"]
    assert len({n["id"] for n in ns}) == 2
    assert [n["pdf"] is not None for n in sorted(ns, key=lambda n: n["languageDetected"])] == [True, False]
    assert all(n["url"] == URL and n["schoolYear"] == "2025-26" for n in ns)


def test_d_a_small_second_language_is_not_a_translation():
    setup_bilingual({"en": 0.80, "es": 0.18})
    assert [n["languageDetected"] for n in export.build("honor", [CDS], {})["notices"]] == ["English"]


def test_d_a_second_language_just_under_a_third_is_not_a_translation():
    setup_bilingual({"en": 0.57, "es": 0.29})
    assert [n["languageDetected"] for n in export.build("honor", [CDS], {})["notices"]] == ["English"]


# F. "(Spanish)" after the link, and Google Docs tabs
def test_f_language_in_the_text_right_after_the_link_is_kept():
    html = '<p><a href="https://drive.google.com/file/d/1fci3Y/view">Annual Parent Notice 25-26</a>&nbsp;(Spanish)</p>'
    (url, text), = extract_links(LexborHTMLParser(html), "https://d.example/p")
    assert "Spanish" in text and "25-26" in text


def test_f_other_text_after_the_link_is_not_pulled_in():
    html = '<p><a href="/a.pdf">Annual Notice 25-26</a> (posted May 3) and more</p>'
    (_, text), = extract_links(LexborHTMLParser(html), "https://d.example/p")
    assert text == "Annual Notice 25-26"


def test_f_google_doc_tabs_stay_separate_links():
    a = norm_url("https://docs.google.com/document/d/ABC123/preview?tab=t.wsqjoo9ehhdq")
    b = norm_url("https://docs.google.com/document/d/ABC123/preview")
    assert a != b and doc_tab(a) == "t.wsqjoo9ehhdq" and b.endswith("/edit")
