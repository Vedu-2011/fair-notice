"""One fixture per crawler gap (Dec 17). A fake fetcher serves small pages, so nothing touches the network."""
import asyncio, json
from fncrawl import crawl, gaps
from fncrawl.links import extract_links_ctx, page_info
from fncrawl.export import normalize_found_via


class R:
    def __init__(self, url, html="", ok=True):
        self.final_url, self.ok, self.status, self.error = url, ok, 200 if ok else 404, "" if ok else "http 404"
        self.content_type, self._h = "text/html", html
    def text(self): return self._h


class FakeFetcher:
    """pages = {url: html}. Anything else is a 404 (sitemap.xml included)."""
    def __init__(self, pages): self.pages, self.asked = pages, []
    async def get(self, url, is_doc=None, **kw):
        self.asked.append(url)
        key = url.rstrip("/")
        for u, h in self.pages.items():
            if u.rstrip("/") == key: return R(url, h)
        return R(url, ok=False)


def run(pages, cds="9900100"):
    path = crawl.OUT / f"{cds}.json"
    if path.exists(): path.unlink()
    f = FakeFetcher(pages)
    res = asyncio.run(crawl.crawl_district(f, dict(cds=cds, name="Test USD", site_url="https://t.example"), asyncio.Semaphore(1)))
    return res, f


def cand(res, needle):
    hits = [c for c in res["candidates"] if needle in c["url"]]
    assert hits, f"no candidate with {needle}: {[c['url'] for c in res['candidates']]}"
    return hits[0]


# ---- Gap 1: Translations links under an English notice ----
def test_translations_link_is_followed_and_its_files_kept_as_notice_candidates():
    pages = {
        "https://t.example/": '<a href="/parents">Parents</a>',
        "https://t.example/parents": '<h2>Annual Notification 2026-27</h2><a href="/files/annual-en.pdf">Annual Notification 2026-27 English</a>'
                                      '<a href="/parents/translations">Translations</a>',
        "https://t.example/parents/translations": '<a href="/files/a1.pdf">Spanish</a><a href="/files/a2.pdf">Vietnamese</a>',
    }
    res, _ = run(pages)
    es = cand(res, "a1.pdf")
    assert es["lang_hints"] == ["es"] and es["year_hints"] == ["2026-27"] and es["link_text"].startswith("Annual Notification 2026-27")
    assert cand(res, "a2.pdf")["lang_hints"] == ["vi"]


def test_a_translations_link_with_no_notice_above_it_is_not_marked_as_a_notice_translation():
    tree, _, _ = page_info('<a href="/pics/translations">Translations</a>')
    (_, text, _, tr), = list(gaps.contextualize(extract_links_ctx(tree, "https://t.example/")))
    assert tr is False and text == "Translations"


def test_a_notice_pages_own_translations_link_is_followed():
    pages = {"https://t.example/": '<a href="/annual-notification">Annual Notification of Parent Rights</a>',
             "https://t.example/annual-notification": '<h1>Annual Notification of Parent Rights</h1><a href="/other-languages">Other languages</a>',
             "https://t.example/other-languages": '<a href="/f/es.pdf">Spanish</a>'}
    res, _ = run(pages, "9900102")
    assert cand(res, "es.pdf")["page_notice"] is True


# ---- Gap 2: student handbook pages ----
def test_student_handbooks_page_is_crawled_and_language_handbooks_kept():
    pages = {"https://t.example/": '<a href="/students/student-handbooks">Student Handbooks</a>',
             "https://t.example/students/student-handbooks": '<a href="/f/hb-es.pdf">Handbook (Spanish) 2026-27</a><a href="/f/hb.pdf">Handbook 2026-27</a>'}
    res, _ = run(pages, "9900103")
    c = cand(res, "hb-es.pdf")
    assert c["lang_hints"] == ["es"] and c["year_hints"] == ["2026-27"]
    cand(res, "hb.pdf")


# ---- Gap 3: titles read from a Google Drive listing count as link-only evidence ----
def test_drive_listing_titles_become_link_only_candidates_with_year_and_language():
    from fncrawl import browser
    folder = "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz012345"
    c = browser.drive_candidates(folder, [dict(id="G" * 28, name="Annual Notification 2026-27 / Spanish.pdf", folder=False)])[0]
    assert c["found_via"] == "district-page" and c["page_url"] == folder and c["lang_hints"] == ["es"] and c["year_hints"] == ["2026-27"]
    from fncrawl.pick import link_only_row
    out = link_only_row(dict(url=c["url"], robots_override=True), c)
    assert out["kind"] == "annual-parent-rights" and out["school_year"] == "2026-27" and out["languages"] == ["es"] and out["robots_skipped"] is True


# ---- Gap 4: the page heading gives the year ----
def test_heading_year_is_added_when_the_file_name_has_none():
    html = '<h2>2026-2027 Handbook</h2><a href="https://t.example/files/rights-es.pdf">Parent Rights (Spanish)</a>'
    tree, _, _ = page_info(html)
    (url, text, lang_text, tr), = list(gaps.contextualize(extract_links_ctx(tree, "https://t.example/p")))
    assert "2026-2027" in text and lang_text == "Parent Rights (Spanish)" and tr is False


def test_heading_year_not_added_when_the_link_has_its_own_year_or_the_heading_has_two():
    tree, _, _ = page_info('<h2>2026-27 Handbook</h2><a href="/f/a.pdf">Rights 2025-26</a>')
    (_, text, _, _), = list(gaps.contextualize(extract_links_ctx(tree, "https://t.example/")))
    assert "2026-27" not in text
    tree, _, _ = page_info('<h2>2025-26 and 2026-27 Handbook</h2><a href="/f/b.pdf">Rights</a>')
    (_, text, _, _), = list(gaps.contextualize(extract_links_ctx(tree, "https://t.example/")))
    assert text == "Rights"


def test_policy_or_form_links_borrow_only_the_year_from_the_heading():
    tree, _, _ = page_info('<h2>2026-2027 Annual Notice to Parents</h2><a href="/f/aup.pdf">Student Acceptable Use Policy SPANISH</a>')
    (_, text, _, _), = list(gaps.contextualize(extract_links_ctx(tree, "https://t.example/")))
    assert "2026-27" in text and "Annual Notice" not in text


def test_drive_file_link_under_a_year_heading_is_kept_by_the_crawler():
    pages = {"https://t.example/": '<a href="/handbook">Parent Student Handbook</a>',
             "https://t.example/handbook": '<h2>Current Year: 2026-27 Handbook</h2>'
                                          '<a href="https://drive.google.com/file/d/' + "H" * 28 + '/view">Manual de Derechos para Familias</a>'}
    res, _ = run(pages, "9900104")
    c = cand(res, "H" * 28)
    assert c["year_hints"] == ["2026-27"] and c["notice_score"] > 0


# ---- language-only links take the words of the notice above them ----
def test_language_only_links_under_a_notice_link_take_its_words():
    html = ('<a href="/f/an.pdf">2026-2027 Annual Notification</a> <a href="/f/ja.pdf">Japanese</a> <a href="/f/es.pdf">Spanish (opens in new window)</a>'
            ' <a href="/f/x">Medical Exemption Form</a> <a href="/f/later-es.pdf">Spanish</a>')
    tree, _, _ = page_info(html)
    out = {u.rsplit("/", 1)[1]: t for u, t, _, _ in gaps.contextualize(extract_links_ctx(tree, "https://t.example/"))}
    assert out["ja.pdf"] == "2026-2027 Annual Notification (Japanese)" and out["es.pdf"].startswith("2026-2027 Annual Notification (Spanish")
    assert out["later-es.pdf"] == "Spanish"      # another link in between ends the group


def test_language_only_links_under_a_bold_label_take_the_label():
    tree, _, _ = page_info('<p><strong>2026-2027 First Day Packet with Parent Notifications</strong> <a href="/f/e.pdf">English</a> <a href="/f/s.pdf">Spanish</a></p>'
                           '<p><strong>Lunch menu</strong> <a href="/f/m.pdf">Spanish</a></p>')
    out = {u.rsplit("/", 1)[1]: t for u, t, _, _ in gaps.contextualize(extract_links_ctx(tree, "https://t.example/"))}
    assert out["s.pdf"] == "2026-2027 First Day Packet with Parent Notifications (Spanish)" and out["m.pdf"] == "Spanish"


def test_a_translations_label_under_the_notice_keeps_the_notice_words():
    # Torrance: <strong>Translations:</strong> sits between the notice link and its language links
    html = ('<h3>The Annual Notification of Parent(s) Rights</h3><p><a href="/f/an.pdf">2026-2027 Annual Notification</a></p>'
            '<p><strong>Translations:</strong> <a href="/f/ja.pdf">Japanese</a> <a href="/f/es.pdf">Spanish</a></p>'
            '<h3>Discipline Matrix</h3><a href="/f/ar.pdf">AR 5144 Discipline Policy</a><p><strong>Translations:</strong> <a href="/f/ja2.pdf">Japanese</a></p>')
    tree, _, _ = page_info(html)
    out = {u.rsplit("/", 1)[1]: t for u, t, _, _ in gaps.contextualize(extract_links_ctx(tree, "https://t.example/"))}
    assert out["ja.pdf"] == "2026-2027 Annual Notification (Japanese)" and out["es.pdf"] == "2026-2027 Annual Notification (Spanish)"
    assert out["ja2.pdf"] == "Japanese"           # under another document: no notice words borrowed


def test_a_page_the_fetcher_refuses_gives_no_candidates():
    """The robots.txt check itself lives in fetch.py and is tested against the real Fetcher in test_robots.py; this checks the crawler
    adds nothing when the fetcher says no (it does not guess the link or follow it some other way)."""
    class Blocked(FakeFetcher):
        async def get(self, url, is_doc=None, **kw):
            self.asked.append(url)
            return R(url, ok=False) if "/private" in url else await super().get(url, is_doc)
    f = Blocked({"https://t.example/": '<a href="/private/annual-notification">Annual Notification</a>'})
    path = crawl.OUT / "9900105.json"
    if path.exists(): path.unlink()
    res = asyncio.run(crawl.crawl_district(f, dict(cds="9900105", name="T", site_url="https://t.example"), asyncio.Semaphore(1)))
    assert res["candidates"] == []


# ---- found_via: a notice found on a normal district page is a district-page find even when the page came from the sitemap ----
def test_found_via_is_district_page_unless_the_file_is_in_the_sitemap_itself():
    assert normalize_found_via("sitemap", "https://d.example/parents") == "district-page"
    assert normalize_found_via("sitemap", "https://d.example/sitemap.xml") == "sitemap"
    assert normalize_found_via("district-page", "https://d.example/parents") == "district-page"


# ---- long handbooks: the 48980 notice section can sit past page 60 ----
def test_rescan_finds_the_notice_section_deep_in_a_long_handbook(tmp_path):
    import hashlib, pymupdf
    from fncrawl import classify
    pdf = tmp_path / "hb.pdf"
    d = pymupdf.open()
    for i in range(90):
        pg = d.new_page(); pg.insert_text((72, 72), "Section on lunch and buses." if i not in (60, 70, 75) else "Annual notification of parent rights under Ed. Code 48980.")
    d.save(str(pdf)); d.close()
    url = "https://t.example/hb.pdf"
    row = dict(url=url, kind="handbook", contains_notice=False, local_pdf=str(pdf), pages=90, strong_hits=0)
    cp = classify.DOCS / (hashlib.sha1(url.encode()).hexdigest() + ".json"); cp.write_text(json.dumps(row))
    assert classify.rescan_handbooks() == dict(checked=1, flipped=1)
    got = json.loads(cp.read_text())
    assert got["contains_notice"] is True and got["rescanned"] is True and got["contains_notice_before_rescan"] is False
    assert classify.rescan_handbooks() == dict(checked=0, flipped=0)      # a second run leaves it alone


def test_rescan_leaves_short_handbooks_and_other_kinds_alone(tmp_path):
    import hashlib
    from fncrawl import classify
    for n, row in enumerate([dict(kind="handbook", pages=40), dict(kind="other", pages=200)]):
        url = f"https://t.example/short{n}.pdf"
        (classify.DOCS / (hashlib.sha1(url.encode()).hexdigest() + ".json")).write_text(json.dumps(dict(url=url, contains_notice=False, local_pdf="/nope.pdf", **row)))
    assert classify.rescan_handbooks() == dict(checked=0, flipped=0)


def test_rescan_ignores_one_stray_48980_citation_and_undoes_an_old_loose_flip(tmp_path):
    import hashlib, pymupdf
    from fncrawl import classify
    pdf = tmp_path / "legal.pdf"
    d = pymupdf.open()
    for i in range(90):
        pg = d.new_page(); pg.insert_text((72, 72), "Legal Reference: Ed. Code 48980" if i == 80 else "Section on lunch and buses.")
    d.save(str(pdf)); d.close()
    url, url2 = "https://t.example/legal.pdf", "https://t.example/oldflip.pdf"
    cp = classify.DOCS / (hashlib.sha1(url.encode()).hexdigest() + ".json")
    cp.write_text(json.dumps(dict(url=url, kind="handbook", contains_notice=False, local_pdf=str(pdf), pages=90)))
    cp2 = classify.DOCS / (hashlib.sha1(url2.encode()).hexdigest() + ".json")
    cp2.write_text(json.dumps(dict(url=url2, kind="handbook", contains_notice=True, rescanned=True, strong_hits=2, local_pdf=str(pdf), pages=90)))
    assert classify.rescan_handbooks()["flipped"] == 0
    assert json.loads(cp.read_text())["contains_notice"] is False and json.loads(cp2.read_text())["contains_notice"] is False


# ---- re-crawl: only open pairs, and merging never drops an old candidate ----
def test_only_districts_with_an_open_pair_are_recrawled():
    from fncrawl import regap
    fs = [dict(districtCds="01100170000000", verdict="Found"), dict(districtCds="01100170000000", verdict="Not found online"),
          dict(districtCds="01611190000000", verdict="Found"), dict(districtCds="01612590000000", verdict="Can't tell")]
    assert regap.districts_to_redo(fs) == ["0110017", "0161259"]


def test_merge_keeps_old_only_candidates_and_the_new_text_wins():
    from fncrawl.regap import merge_candidates
    old = [dict(url="a", link_text="Spanish", year_hints=[]), dict(url="drive-only", link_text="Folder / Handbook 26-27.pdf")]
    new = [dict(url="a", link_text="2026-27 Annual Notification (Spanish)", year_hints=["2026-27"]), dict(url="b", link_text="x")]
    got = {c["url"]: c for c in merge_candidates(old, new)}
    assert set(got) == {"a", "b", "drive-only"} and got["a"]["year_hints"] == ["2026-27"]


def test_changed_link_text_sends_the_document_to_be_classified_again():
    import hashlib
    from fncrawl import classify, regap
    old = [dict(url="https://t.example/x.pdf", link_text="Spanish"), dict(url="https://t.example/y.pdf", link_text="same")]
    new = [dict(url="https://t.example/x.pdf", link_text="Annual Notification 2026-27 (Spanish)"), dict(url="https://t.example/y.pdf", link_text="same")]
    urls = regap.changed_urls(old, new)
    assert urls == ["https://t.example/x.pdf"]
    for u in ("https://t.example/x.pdf", "https://t.example/y.pdf"):
        (classify.DOCS / (hashlib.sha1(u.encode()).hexdigest() + ".json")).write_text("{}")
    assert regap.invalidate(urls) == 1
    assert (regap.ROOT / "docs_cache_before_gapfix" / (hashlib.sha1(urls[0].encode()).hexdigest() + ".json")).exists()


# ---- review fixes (Dec 17): headings lend only the year; a language-only link is only a language ----
def _ctx(html):
    tree, _, _ = page_info(html)
    return {u.rsplit("/", 1)[1]: t for u, t, _, _ in gaps.contextualize(extract_links_ctx(tree, "https://t.example/"))}


def test_a_brochure_under_a_notices_heading_gets_the_year_but_not_the_notice_words():
    out = _ctx('<h2>Annual Notices 2026-27</h2><a href="/f/bullying-brochure.pdf">Bullying Prevention Brochure</a>')
    assert out["bullying-brochure.pdf"] == "Bullying Prevention Brochure - school year 2026-27 (from the heading above)"


def test_a_rights_link_under_a_year_heading_still_takes_the_heading_words():
    out = _ctx('<h2>2026-27 Annual Notification</h2><a href="/f/r.pdf">Parent Rights (Spanish)</a>')
    assert "Annual Notification" in out["r.pdf"]


def test_a_language_in_a_longer_title_is_not_language_only():
    out = _ctx('<a href="/f/a.pdf">2026-27 Annual Notification</a> <a href="/f/m.pdf">Medication Form (Spanish)</a>')
    assert out["m.pdf"] == "Medication Form (Spanish)"
    assert gaps.is_language_only("Spanish version") and gaps.is_language_only("Español (opens in new window)")
    assert not gaps.is_language_only("Per Pupil Funding")


def test_bold_text_inside_a_link_is_not_a_heading_for_the_links_after_it():
    out = _ctx('<a href="/f/cal.pdf"><strong>Calendar 2026-27</strong></a><a href="/f/rights-es.pdf">Parent Rights (Spanish)</a>')
    assert out["rights-es.pdf"] == "Parent Rights (Spanish)"


def test_spanish_handbook_titles_with_los_count_as_notice_links():
    """Sanger Unified's Spanish handbook is titled "Manual Para Los Padres"; the old phrase list needed "Manual para padres"."""
    from fncrawl.keywords import link_scores
    for t in ("Manual Para Los Padres", "Manual de los Padres y Estudiantes", "Guía para los padres", "Manual para padres"):
        assert link_scores(t, "https://drive.google.com/open?id=x")[0] > 0, t
    assert link_scores("Mapa del sitio", "https://d.example/mapa")[0] == 0
