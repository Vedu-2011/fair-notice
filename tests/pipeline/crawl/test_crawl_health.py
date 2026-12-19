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
    assert h == dict(hit_cap=False, unread_notice_pages=0, dropped_at_depth=0, dropped_examples=[], thin_notice_pages=0, failed_notice_pages=0, site_unreadable=False)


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


def _chain(n):
    """front page -> /p1 -> ... -> /pN, every link says "Parent Handbook"."""
    pages = {"https://t.example/": '<a href="/p1">Parent Handbook 1</a>'}
    for i in range(1, n + 1):
        pages[f"https://t.example/p{i}"] = f'<a href="/p{i + 1}">Parent Handbook {i + 1}</a>' if i < n else "<h1>Parent Handbook</h1><p>" + "words " * 100 + "</p>"
    return pages


def test_notice_page_four_clicks_down_is_still_read():
    h = run(_chain(4))
    assert h["dropped_at_depth"] == 0 and h["failed_notice_pages"] == 0


def test_notice_page_too_deep_even_for_the_notice_allowance_is_recorded():
    h = run(_chain(8))
    assert h["dropped_at_depth"] == 1 and h["dropped_examples"] == ["https://t.example/p6"]


def test_other_pages_are_still_limited_to_three_clicks():
    pages = {"https://t.example/": '<a href="/about">About us</a>', "https://t.example/about": '<a href="/about/a">Our schools</a>',
             "https://t.example/about/a": '<a href="/about/a/b">Our history</a>', "https://t.example/about/a/b": '<a href="/about/a/b/c">Our story</a>',
             "https://t.example/about/a/b/c": "<p>end</p>"}
    f = FakeFetcher(pages)
    path = crawl.OUT / "9900200.json"
    if path.exists(): path.unlink()
    h = asyncio.run(crawl.crawl_district(f, dict(cds="9900200", name="Test USD", site_url="https://t.example"), asyncio.Semaphore(1)))["health"]
    assert h["dropped_at_depth"] == 0
    assert "https://t.example/about/a/b/c" not in f.asked  # an ordinary page four clicks down is never fetched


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
