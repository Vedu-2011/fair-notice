import asyncio, json
import httpx
from fncrawl import fetch
from fncrawl.fetch import Fetcher

ROBOTS = "User-agent: *\nDisallow: /private/\n"


def make_fetcher(tmp_path, monkeypatch, mode="honor"):
    monkeypatch.setattr(fetch, "HOST_DELAY", 0)
    monkeypatch.setattr(fetch, "ROBOTS_MODE", mode)
    hits = []

    def handler(request: httpx.Request) -> httpx.Response:
        hits.append(request.url.path)
        if request.url.path == "/robots.txt":
            return httpx.Response(200, text=ROBOTS)
        if request.url.path.endswith(".pdf"):
            return httpx.Response(200, content=b"%PDF-1.4 fake", headers={"content-type": "application/pdf"})
        return httpx.Response(200, text="<html><body>hi</body></html>", headers={"content-type": "text/html"})

    f = Fetcher(concurrency=2, cache_dir=tmp_path)
    f.client = httpx.AsyncClient(transport=httpx.MockTransport(handler), follow_redirects=True)
    return f, hits


def run(f, url):
    async def go():
        try:
            return await f.get(url)
        finally:
            await f.close()
    return asyncio.run(go())


def test_allowed_page_is_fetched(tmp_path, monkeypatch):
    f, hits = make_fetcher(tmp_path, monkeypatch)
    r = run(f, "https://d.example/parents")
    assert r.ok and not r.robots_blocked and "/parents" in hits


def test_disallowed_page_is_never_requested(tmp_path, monkeypatch):
    f, hits = make_fetcher(tmp_path, monkeypatch)
    r = run(f, "https://d.example/private/page")
    assert r.robots_blocked and r.status == 0 and "blocked by robots" in r.error
    assert "/private/page" not in hits


def test_disallowed_pdf_is_never_requested_in_honor_mode(tmp_path, monkeypatch):
    f, hits = make_fetcher(tmp_path, monkeypatch)
    r = run(f, "https://d.example/private/notice.pdf")
    assert r.robots_blocked and not r.ok and not r.robots_override
    assert "/private/notice.pdf" not in hits


def test_all_mode_reproduces_the_old_override_and_flags_it(tmp_path, monkeypatch):
    f, hits = make_fetcher(tmp_path, monkeypatch, mode="all")
    r = run(f, "https://d.example/private/notice.pdf")
    assert r.ok and r.robots_override and not r.robots_blocked
    assert "/private/notice.pdf" in hits


def test_all_mode_still_blocks_disallowed_web_pages(tmp_path, monkeypatch):
    f, _ = make_fetcher(tmp_path, monkeypatch, mode="all")
    assert run(f, "https://d.example/private/page").robots_blocked


def test_old_override_in_the_cache_is_not_used_in_honor_mode(tmp_path, monkeypatch):
    f, hits = make_fetcher(tmp_path, monkeypatch, mode="all")
    url = "https://d.example/private/notice.pdf"
    run(f, url)
    f2, hits2 = make_fetcher(tmp_path, monkeypatch, mode="honor")
    r = run(f2, url)
    assert r.robots_blocked and r.path is None and hits2 == []


def test_blocked_decision_is_saved_so_the_next_run_does_not_ask_again(tmp_path, monkeypatch):
    f, _ = make_fetcher(tmp_path, monkeypatch)
    url = "https://d.example/private/x"
    run(f, url)
    meta = next(tmp_path.rglob("*.json"))
    assert any(json.loads(p.read_text()).get("robots_blocked") for p in tmp_path.rglob("*.json"))
    assert meta.exists()


def test_bad_robots_mode_stops_the_run():
    import importlib, os, pytest
    os.environ["ROBOTS_MODE"] = "ignore"
    try:
        with pytest.raises(SystemExit):
            importlib.reload(fetch)
    finally:
        os.environ.pop("ROBOTS_MODE")
        importlib.reload(fetch)


def test_unreachable_robots_txt_means_nothing_is_fetched(tmp_path, monkeypatch):
    monkeypatch.setattr(fetch, "HOST_DELAY", 0)
    monkeypatch.setattr(fetch, "ROBOTS_MODE", "honor")
    hits = []

    def handler(request: httpx.Request) -> httpx.Response:
        hits.append(request.url.path)
        return httpx.Response(503, text="down") if request.url.path == "/robots.txt" else httpx.Response(200, text="<html>hi</html>")

    f = Fetcher(concurrency=2, cache_dir=tmp_path)
    f.client = httpx.AsyncClient(transport=httpx.MockTransport(handler), follow_redirects=True)
    r = run(f, "https://d.example/parents")
    assert r.robots_blocked and "/parents" not in hits


def test_redirect_into_a_disallowed_path_drops_the_body(tmp_path, monkeypatch):
    monkeypatch.setattr(fetch, "HOST_DELAY", 0)
    monkeypatch.setattr(fetch, "ROBOTS_MODE", "honor")

    def handler(request: httpx.Request) -> httpx.Response:
        p = request.url.path
        if p == "/robots.txt": return httpx.Response(200, text=ROBOTS)
        if p == "/ok": return httpx.Response(302, headers={"location": "/private/x"})
        return httpx.Response(200, text="<html>secret</html>", headers={"content-type": "text/html"})

    f = Fetcher(concurrency=2, cache_dir=tmp_path)
    f.client = httpx.AsyncClient(transport=httpx.MockTransport(handler), follow_redirects=True)
    r = run(f, "https://d.example/ok")
    assert r.robots_blocked and r.path is None
