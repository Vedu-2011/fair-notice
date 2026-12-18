"""What the crawler records about how completely it read a district (feeds the "Not found online" gate in publish)."""
import asyncio
from fncrawl import crawl
from test_gaps import FakeFetcher


def run(pages, cds="9900200", max_pages=None, monkeypatch=None):
    path = crawl.OUT / f"{cds}.json"
    if path.exists(): path.unlink()
    f = FakeFetcher(pages)
    return asyncio.run(crawl.crawl_district(f, dict(cds=cds, name="Test USD", site_url="https://t.example"), asyncio.Semaphore(1)))["health"]


def test_a_small_site_read_to_the_end_is_healthy():
    h = run({"https://t.example/": '<a href="/parents">Parents</a>', "https://t.example/parents": "<h1>Parents</h1><p>" + "words " * 100 + "</p>"})
    assert h == dict(hit_cap=False, unread_notice_pages=0, dropped_at_depth=0, thin_notice_pages=0, failed_notice_pages=0, site_unreadable=False)


def test_page_limit_with_pages_left_is_recorded(monkeypatch):
    monkeypatch.setattr(crawl, "MAX_PAGES", 2)
    pages = {"https://t.example/": "".join(f'<a href="/parents/p{i}">Parents page {i}</a>' for i in range(6))}
    pages.update({f"https://t.example/parents/p{i}": "<p>x</p>" for i in range(6)})
    assert run(pages)["hit_cap"] is True


def test_notice_page_with_only_a_heading_is_thin():
    pages = {"https://t.example/": '<a href="/rights">Annual Notification of Parent Rights</a>',
             "https://t.example/rights": "<nav>" + "menu " * 200 + "</nav><h1>Parents' Rights</h1>"}
    assert run(pages)["thin_notice_pages"] == 1


def test_notice_page_that_could_not_be_opened_is_recorded():
    pages = {"https://t.example/": '<a href="/rights">Annual Notification of Parent Rights</a>'}   # /rights is a 404
    assert run(pages)["failed_notice_pages"] == 1


def test_notice_page_one_click_too_deep_is_recorded():
    pages = {"https://t.example/": '<a href="/a">Parent Handbook A</a>', "https://t.example/a": '<a href="/b">Parent Handbook B</a>',
             "https://t.example/b": '<a href="/c">Parent Handbook C</a>', "https://t.example/c": '<a href="/d">Parent Handbook D</a>'}
    assert run(pages)["dropped_at_depth"] == 1


def test_export_lists_notice_files_that_were_never_opened():
    import hashlib, json
    from fncrawl import export
    from fncrawl.paths import ROOT
    (ROOT / "docs_cache").mkdir(exist_ok=True)
    opened, never = "https://d.example/a.pdf", "https://d.example/b.pdf"
    cands = [dict(url=opened, link_text="Annual Notice", notice_score=2, lang_hints=["en"], year_hints=["2026-27"]),
             dict(url=never, link_text="Parent Handbook Spanish", notice_score=2, lang_hints=["es"], year_hints=["2026-27"])]
    (ROOT / "docs_cache" / (hashlib.sha1(opened.encode()).hexdigest() + ".json")).write_text(json.dumps(dict(url=opened, fetched=True)))
    h = export.district_health(dict(candidates=cands, health=dict(hit_cap=False)), "honor")
    assert h["recorded"] is True and [u["url"] for u in h["unopened"]] == [never] and h["unopened"][0]["languages"] == ["Spanish"]
    assert export.district_health(dict(candidates=[]), "honor")["recorded"] is False


def test_a_notice_page_that_fails_below_the_front_page_is_recorded():
    pages = {"https://t.example/": '<a href="/parents">Parents</a>', "https://t.example/parents": '<a href="/hb">Parent Handbook</a><p>' + "words " * 100 + "</p>"}   # /hb is a 404
    assert run(pages)["failed_notice_pages"] == 1


def test_a_front_page_that_cannot_be_opened_is_recorded():
    assert run({})["site_unreadable"] is True


def _cache(url, **row):
    import hashlib, json
    from fncrawl.paths import ROOT
    (ROOT / "docs_cache").mkdir(exist_ok=True)
    (ROOT / "docs_cache" / (hashlib.sha1(url.encode()).hexdigest() + ".json")).write_text(json.dumps(dict(url=url, **row)))


def test_export_lists_an_unread_file_that_only_carries_a_language_label():
    from fncrawl import export
    url = "https://d.example/es.pdf"
    h = export.district_health(dict(candidates=[dict(url=url, link_text="Español", notice_score=0, lang_hints=["es"], year_hints=[])], health=dict(hit_cap=False)), "honor")
    assert [u["url"] for u in h["unopened"]] == [url]


def test_export_lists_a_robots_blocked_file_that_is_not_a_link_only_row():
    from fncrawl import export
    url = "https://d.example/files/Rights_and_Responsibilities_Spanish.pdf"
    _cache(url, fetched=False, robots_blocked=True)
    cands = [dict(url=url, link_text="Rights and Responsibilities (Spanish)", notice_score=1, lang_hints=["es"], year_hints=[], kind="pdf")]
    h = export.district_health(dict(candidates=cands, health=dict(hit_cap=False)), "honor")
    assert [u["why"] for u in h["unopened"]] == ["robots.txt"]
