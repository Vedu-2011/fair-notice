"""Polite browser for the blind checkers (job 430). Written separately from the crawler on purpose.

  python bench/blind_browse.py <pair-id> <checker-id> <url>

Rules it enforces by itself, so a checker cannot break them:
  - robots.txt is honored (a blocked page is not opened and does not use up the budget);
  - at most 1 page load per second per host, across all checkers running at once (lock file);
  - at most MAX_LOADS page loads per (pair, checker). Robots.txt reads do not count.
Output: final URL, title, visible text (first part) and the links on the page (text -> address). PDFs: page count and first-page text.
"""
import fcntl, json, re, sys, time, urllib.robotparser
from pathlib import Path
from urllib.parse import urljoin, urlparse

import httpx
from playwright.sync_api import sync_playwright

UA = "FairNoticeResearch/0.1 (student project)"
MAX_LOADS = 15
HOST_DELAY = 1.05
TEXT_LIMIT = 5000
LINK_LIMIT = 120
STATE = Path.home() / "Hackathons" / "_data" / "fairnotice" / "bench" / "browse-state"
LINK_JS = """() => [...document.querySelectorAll('a[href]')].map(a => [(a.innerText || a.getAttribute('aria-label') || a.title || '').trim().replace(/\\s+/g,' ').slice(0,90), a.href]).filter(x => x[1].startsWith('http'))"""


def robots_allows(url):
    host = urlparse(url).netloc
    cache = STATE / "robots" / (re.sub(r"[^\w.-]", "_", host) + ".txt")
    cache.parent.mkdir(parents=True, exist_ok=True)
    if not cache.exists():
        origin = f"{urlparse(url).scheme}://{host}/robots.txt"
        try:
            time.sleep(0)  # robots read is one request; the host lock below also spaces it
            wait_turn(host)
            r = httpx.get(origin, headers={"User-Agent": UA}, timeout=15, follow_redirects=True)
            body = r.text if r.status_code == 200 else ("" if r.status_code < 500 else "User-agent: *\nDisallow: /\n")
        except Exception:
            body = "User-agent: *\nDisallow: /\n"  # unreadable robots.txt: fetch nothing (RFC 9309)
        cache.write_text(body)
    rp = urllib.robotparser.RobotFileParser()
    rp.parse(cache.read_text().splitlines())
    return rp.can_fetch(UA, url)


def wait_turn(host):
    """1 request per second per host, shared by every checker process."""
    lock = STATE / "locks" / (re.sub(r"[^\w.-]", "_", host) + ".lock")
    lock.parent.mkdir(parents=True, exist_ok=True)
    with open(lock, "a+") as fh:
        fcntl.flock(fh, fcntl.LOCK_EX)
        fh.seek(0)
        try:
            last = float(fh.read().strip() or 0)
        except ValueError:
            last = 0
        gap = time.time() - last
        if gap < HOST_DELAY:
            time.sleep(HOST_DELAY - gap)
        fh.seek(0); fh.truncate(); fh.write(str(time.time())); fh.flush()
        fcntl.flock(fh, fcntl.LOCK_UN)


def use_budget(pair, checker):
    f = STATE / "budget" / f"{pair}-{checker}.json"
    f.parent.mkdir(parents=True, exist_ok=True)
    used = json.loads(f.read_text()) if f.exists() else []
    return f, used


def main():
    if len(sys.argv) != 4:
        sys.exit("usage: blind_browse.py <pair-id> <checker-id> <url>")
    pair, checker, url = sys.argv[1:]
    if not re.fullmatch(r"P\d{2}", pair) or not re.fullmatch(r"[A-Za-z0-9]{1,3}", checker):
        sys.exit("bad pair or checker id")
    if urlparse(url).scheme not in ("http", "https"):
        sys.exit("only http/https addresses")
    f, used = use_budget(pair, checker)
    left = MAX_LOADS - len(used)
    if left <= 0:
        print(f"BUDGET USED UP: {MAX_LOADS} page loads already used for this pair. Stop and give your answer.")
        return
    if not robots_allows(url):
        print(f"BLOCKED BY ROBOTS.TXT: {url} may not be opened. (Did not use a page load. {left} left.) Say so in your answer if it matters.")
        return
    host = urlparse(url).netloc
    wait_turn(host)
    f.write_text(json.dumps(used + [url]))
    print(f"[page load {len(used)+1} of {MAX_LOADS}]")
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            ctx = browser.new_context(user_agent=UA, ignore_https_errors=True, viewport={"width": 1280, "height": 900})
            page = ctx.new_page()
            try:
                resp = page.goto(url, wait_until="domcontentloaded", timeout=25000)
            except Exception as e:
                if "Download is starting" in str(e):
                    return pdf_report(url)
                raise
            ctype = (resp.headers.get("content-type", "") if resp else "")
            status = resp.status if resp else 0
            if page.url != url and not robots_allows(page.url):
                print(f"REDIRECTED to {page.url}, which robots.txt does not allow. Not read.")
                return
            try:
                page.wait_for_load_state("networkidle", timeout=4000)
            except Exception:
                pass
            if "pdf" in ctype:
                browser.close()
                return pdf_report(page.url)
            title = page.title()
            text = re.sub(r"\n{3,}", "\n\n", page.inner_text("body"))[:TEXT_LIMIT]
            links = page.evaluate(LINK_JS)
            seen, out = set(), []
            for t, h in links:
                if h in seen:
                    continue
                seen.add(h); out.append((t, h))
            print(f"URL: {page.url}\nHTTP: {status}\nTITLE: {title}\n--- TEXT (first {TEXT_LIMIT} chars) ---\n{text}\n--- LINKS ({len(out)} total, first {LINK_LIMIT}) ---")
            for t, h in out[:LINK_LIMIT]:
                print(f"{t or '(no text)'} -> {h}")
            browser.close()
    except Exception as e:
        print(f"COULD NOT LOAD: {type(e).__name__}: {str(e)[:200]}")


def pdf_report(url):
    import pymupdf
    r = httpx.get(url, headers={"User-Agent": UA}, timeout=40, follow_redirects=True)
    doc = pymupdf.open(stream=r.content, filetype="pdf")
    first = "\n".join(doc[i].get_text() for i in range(min(2, len(doc))))[:3000]
    print(f"URL: {url}\nTYPE: PDF, {len(doc)} pages\n--- TEXT of first pages ---\n{first}")


main()
