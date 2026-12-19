"""Polite browser for the blind checkers (job 430). Written separately from the crawler on purpose.

  python bench/blind_browse.py <pair-id> <checker-id> <url> [link-filter-regex]

Rules it enforces by itself, so a checker cannot break them:
  - robots.txt is honored (a blocked page is not opened and does not use up the budget);
  - at most 1 page load per second per host, across all checkers running at once (lock file);
  - at most MAX_LOADS page loads per (pair, checker). Robots.txt reads do not count.

Output for a web page: final URL, title, main-content text, the links inside the main content, then other links that look relevant
(notice, handbook, language, year, PDF, Drive/Docs...) or match the optional regex (tested on link text + address, case-insensitive).
Google Drive folders list their files with a file address. Drive files and Google Docs are opened as PDF/text. PDFs: page count + first pages.
"""
import fcntl, json, re, sys, time, urllib.robotparser
from pathlib import Path
from urllib.parse import urlparse

import httpx
from playwright.sync_api import sync_playwright

UA = "FairNoticeResearch/0.1 (student project)"
MAX_LOADS = 15
HOST_DELAY = 1.05
TEXT_LIMIT = 5000
LINK_LIMIT = 200
OTHER_LIMIT = 60
RELEVANT = re.compile(
    r"notif|annual|handbook|parent.?rights|rights.{0,12}responsib|translat|spanish|espa|chinese|vietnam|arabic|armenian|korean|russian|"
    r"farsi|punjabi|tagalog|hmong|\.pdf|drive\.google|docs\.google|2026|2025|26-27|25-26|uniform complaint|48980", re.I)
STATE = Path.home() / "Hackathons" / "_data" / "fairnotice" / "bench" / "browse-state"
MAIN_SEL = "main, [role=main], #main-content, #content, #main, article"
MAIN_JS = "() => { const m = document.querySelector('%s'); return m ? m.innerText : ''; }" % MAIN_SEL
LINK_JS = """() => { const m = document.querySelector('%s');
  return [...document.querySelectorAll('a[href]')].map(a => [(a.innerText || a.getAttribute('aria-label') || a.title || '').trim().replace(/\\s+/g,' ').slice(0,90), a.href, !!(m && m.contains(a))]).filter(x => x[1].startsWith('http')); }""" % MAIN_SEL
DRIVE_ITEMS_JS = """() => { const rows=[...document.querySelectorAll('tr[data-id]')];
  if (rows.length) return rows.map(e=>[e.getAttribute('data-id'),(e.innerText||'').split('\\n')[0]]);
  return [...document.querySelectorAll('div[data-id][aria-label]')].map(e=>[e.getAttribute('data-id'),e.getAttribute('aria-label')]); }"""
DRIVE_FOLDER = re.compile(r"drive\.google\.com/(?:drive/)?(?:u/\d+/)?folders/([\w-]+)")
DRIVE_FILE = re.compile(r"drive\.google\.com/(?:file/d/|open\?id=|uc\?[^ ]*id=)([\w-]+)")
GDOC = re.compile(r"docs\.google\.com/document/d/([\w-]+)")


def robots_allows(url):
    host = urlparse(url).netloc
    cache = STATE / "robots" / (re.sub(r"[^\w.-]", "_", host) + ".txt")
    cache.parent.mkdir(parents=True, exist_ok=True)
    if not cache.exists():
        origin = f"{urlparse(url).scheme}://{host}/robots.txt"
        try:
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
        fh.seek(0)
        fh.truncate()
        fh.write(str(time.time()))
        fh.flush()
        fcntl.flock(fh, fcntl.LOCK_UN)


def use_budget(pair, checker):
    f = STATE / "budget" / f"{pair}-{checker}.json"
    f.parent.mkdir(parents=True, exist_ok=True)
    used = json.loads(f.read_text()) if f.exists() else []
    return f, used


def direct_address(url):
    """Drive files and Google Docs cannot be read in a page; use their download/export address instead."""
    if m := DRIVE_FILE.search(url):
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}"
    if m := GDOC.search(url):
        return f"https://docs.google.com/document/d/{m.group(1)}/export?format=txt"
    return None


def main():
    if len(sys.argv) not in (4, 5):
        sys.exit("usage: blind_browse.py <pair-id> <checker-id> <url> [link-filter-regex]")
    pair, checker, url = sys.argv[1:4]
    flt = re.compile(sys.argv[4], re.I) if len(sys.argv) == 5 else None
    if not re.fullmatch(r"[PFV]\d{2,3}", pair) or not re.fullmatch(r"[A-Za-z0-9]{1,3}", checker):
        sys.exit("bad pair or checker id")
    if urlparse(url).scheme not in ("http", "https"):
        sys.exit("only http/https addresses")
    f, used = use_budget(pair, checker)
    left = MAX_LOADS - len(used)
    if left <= 0:
        print(f"BUDGET USED UP: {MAX_LOADS} page loads already used for this pair. Stop and give your answer.")
        return
    direct = direct_address(url)
    if not robots_allows(url) or (direct and not robots_allows(direct)):
        print(f"BLOCKED BY ROBOTS.TXT: {url} may not be opened. (Did not use a page load. {left} left.) Say so in your answer if it matters.")
        return
    wait_turn(urlparse(url).netloc)
    f.write_text(json.dumps(used + [url]))
    print(f"[page load {len(used)+1} of {MAX_LOADS}]")
    try:
        if direct:
            return direct_report(url, direct)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            ctx = browser.new_context(user_agent=UA, ignore_https_errors=True, viewport={"width": 1280, "height": 900})
            page = ctx.new_page()
            try:
                resp = page.goto(url, wait_until="domcontentloaded", timeout=25000)
            except Exception as e:
                if "Download is starting" in str(e):
                    browser.close()
                    return pdf_report(url)
                raise
            ctype = resp.headers.get("content-type", "") if resp else ""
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
            if DRIVE_FOLDER.search(page.url):
                return drive_folder_report(page, browser)
            web_report(page, status, flt)
            browser.close()
    except Exception as e:
        print(f"COULD NOT LOAD: {type(e).__name__}: {str(e)[:200]}")


def web_report(page, status, flt):
    main_text = re.sub(r"\n{3,}", "\n\n", page.evaluate(MAIN_JS) or "")
    has_main = len(main_text) > 300
    text = (main_text if has_main else re.sub(r"\n{3,}", "\n\n", page.inner_text("body")))[:TEXT_LIMIT]
    seen, out = set(), []
    for t, h, in_main in page.evaluate(LINK_JS):
        if h not in seen:
            seen.add(h)
            out.append((t, h, in_main))
    match = (lambda t, h: bool(flt.search(t + " " + h))) if flt else (lambda t, h: bool(RELEVANT.search(t + " " + h)))
    inmain = [x for x in out if x[2] and (not flt or match(x[0], x[1]))]
    others = [x for x in out if not x[2] and match(x[0], x[1])]
    print(f"URL: {page.url}\nHTTP: {status}\nTITLE: {page.title()}\n--- TEXT ({'main content' if has_main else 'page body'}, first {TEXT_LIMIT} chars) ---\n{text}")
    print(f"--- LINKS INSIDE THE MAIN CONTENT ({len(inmain)}) ---")
    for t, h, _ in inmain[:LINK_LIMIT]:
        print(f"{t or '(no text)'} -> {h}")
    print(f"--- OTHER LINKS THAT LOOK RELEVANT, e.g. menu or footer ({len(others)} of {len(out)} links on the page; first {OTHER_LIMIT}) ---")
    for t, h, _ in others[:OTHER_LIMIT]:
        print(f"{t or '(no text)'} -> {h}")
    print('--- To search all links yourself, run again with a 4th argument: a regex on link text + address, e.g. "handbook|2026". ---')


def drive_folder_report(page, browser):
    try:
        page.wait_for_selector("tr[data-id], div[data-id][aria-label]", timeout=9000)
    except Exception:
        print("Drive folder: no file list appeared (private, empty or blocked).")
        browser.close()
        return
    items = page.evaluate(DRIVE_ITEMS_JS)
    print(f"URL: {page.url}\nGoogle Drive folder, {len(items)} entries. Open a file with its address below (a sub-folder uses /drive/folders/<id>):")
    for ident, name in items[:120]:
        if ident and len(ident) >= 20:
            print(f"{name} -> https://drive.google.com/file/d/{ident}/view")
    browser.close()


def _pdf_text(content):
    import pymupdf
    doc = pymupdf.open(stream=content, filetype="pdf")
    return len(doc), "\n".join(doc[i].get_text() for i in range(min(2, len(doc))))[:3000]


def direct_report(url, direct):
    r = httpx.get(direct, headers={"User-Agent": UA}, timeout=40, follow_redirects=True)
    ctype = r.headers.get("content-type", "")
    if "pdf" in ctype or r.content[:4] == b"%PDF":
        pages, first = _pdf_text(r.content)
        print(f"URL: {url}\nTYPE: PDF, {pages} pages\n--- TEXT of first pages ---\n{first}")
    elif "text/plain" in ctype:
        print(f"URL: {url}\nTYPE: Google Doc as text\n--- TEXT (first 3000 chars) ---\n{r.text[:3000]}")
    else:
        print(f"URL: {url}\nCould not read it as a PDF or text (HTTP {r.status_code}, {ctype[:40]}). It may need a login or a click-through.")


def pdf_report(url):
    r = httpx.get(url, headers={"User-Agent": UA}, timeout=40, follow_redirects=True)
    pages, first = _pdf_text(r.content)
    print(f"URL: {url}\nTYPE: PDF, {pages} pages\n--- TEXT of first pages ---\n{first}")


main()
