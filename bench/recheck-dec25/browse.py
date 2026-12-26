"""Polite page opener for the Dec 25 blind re-check. Same idea as bench/blind_browse.py, with stricter manners.

  browse.py <pair-id> <checker-id> <url> [regex]

It enforces the rules itself, so a checker cannot break them:
  - robots.txt is honored with the wildcard rules (Protego); every redirect hop is checked too;
  - one request at a time per site, 2 seconds between the end of one and the start of the next, across all checkers;
  - at most MAX_LOADS page loads per (pair, checker). Looking again at something already opened costs nothing. A page another
    checker opened today is served from the saved copy, so the site is asked once.

A web page prints its text and links; with a regex, only the links that match (text + address) and the lines that match.
A PDF or Google Doc prints page count and first pages; with a regex, every matching line with its page number.
Every load is logged to _state/log.jsonl.
"""
import fcntl
import hashlib
import json
import os
import re
import sys
import time
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from urllib.parse import urljoin, urlparse

import httpx
import pymupdf
from playwright.sync_api import sync_playwright
from protego import Protego

UA = "FairNoticeResearch/0.1 (student project)"
HERE = Path(__file__).resolve().parent
STATE = Path(os.environ.get("RECHECK_STATE", HERE / "_state"))  # the second look uses an empty folder, so every link is really opened again
MAX_LOADS = 20
HOST_DELAY = 2.0
MAX_HOPS = 6
TEXT_LIMIT = 6000
DOC_FIRST_PAGES = 3
DOC_LIMIT = 4500
MAX_MATCHES = 40
MAX_LINKS = 160
SCAN_CHARS_PER_PAGE = 40
PICTURE_PAGES = 4
HEAVY = {"image", "media", "font"}
RELEVANT = re.compile(
    r"notif|annual|handbook|manual|parent|famil|padres|rights|derechos|translat|language|spanish|espa|chinese|中文|vietnam|"
    r"arabic|armenian|korean|russian|farsi|punjabi|tagalog|hmong|hebrew|\.pdf|drive\.google|docs\.google|202[56]|2[56]-2[67]|forms|enroll", re.I)
DRIVE_FILE = re.compile(r"drive\.google\.com/(?:file/d/|open\?id=|uc\?[^ ]*id=)([\w-]+)")
DRIVE_NOISE = re.compile(r"\d+|/|error_outline|Unable to load thumbnail|Zoom (in|out)|Hide .*|Show outline|File|View|Tools|Help|More|Page|Print|Download|Full screen|Page zoom control")
GOOGLE_DOC = re.compile(r"docs\.google\.com/document/(?:u/\d+/)?d/(?!e/)([\w-]+)")
LINKS_JS = """() => [...document.querySelectorAll('a[href], iframe[src], embed[src], object[data]')].map(e => [
  (e.innerText || e.getAttribute('aria-label') || e.title || (e.querySelector && e.querySelector('img[alt]') || {}).alt || e.tagName).trim().replace(/\\s+/g,' ').slice(0,110),
  e.href || e.src || e.data]).filter(x => x[1] && x[1].startsWith('http'))"""
DRIVE_ROWS_JS = """() => [...document.querySelectorAll('[data-id]')].map(e => [e.getAttribute('data-id'),
  (e.getAttribute('aria-label') || e.innerText || '').split('\\n')[0]]).filter(x => x[0].length >= 20 && x[1])"""


class Blocked(Exception):
    pass


def safe_name(text):
    return re.sub(r"[^\w.-]", "_", text)


@contextmanager
def site_turn(host):
    """Hold the site's lock for the whole request, then leave a 2 second gap before anyone else may ask it."""
    lock = STATE / "locks" / safe_name(host)
    lock.parent.mkdir(parents=True, exist_ok=True)
    with open(lock, "a+") as handle:
        fcntl.flock(handle, fcntl.LOCK_EX)
        handle.seek(0)
        gap = time.time() - float(handle.read().strip() or 0)
        if gap < HOST_DELAY:
            time.sleep(HOST_DELAY - gap)
        try:
            yield
        finally:
            handle.seek(0)
            handle.truncate()
            handle.write(str(time.time()))
            handle.flush()


def robots_body(origin, host):
    """RFC 9309: a missing file (4xx) allows everything; an unreachable one (5xx, no answer) allows nothing."""
    for attempt in range(2):
        try:
            with site_turn(host):
                r = httpx.get(f"{origin}/robots.txt", headers={"User-Agent": UA}, timeout=20, follow_redirects=True)
            if r.status_code < 400:
                return r.text
            if r.status_code < 500:
                return ""
        except httpx.HTTPError:
            pass
    return "User-agent: *\nDisallow: /\n# unreachable"


def check_robots(url):
    parts = urlparse(url)
    if parts.scheme not in ("http", "https"):
        raise Blocked(f"{url} is not a web address")
    cache = STATE / "robots" / f"{parts.scheme}_{safe_name(parts.netloc)}.txt"
    if not cache.exists():
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_text(robots_body(f"{parts.scheme}://{parts.netloc}", parts.netloc))
    body = cache.read_text()
    if not Protego.parse(body).can_fetch(url, UA):
        why = "its robots.txt could not be read, so nothing may be opened" if "# unreachable" in body else "robots.txt does not allow it"
        raise Blocked(f"{url}: {why}")


def polite_get(url):
    for _ in range(MAX_HOPS):
        check_robots(url)
        with site_turn(urlparse(url).netloc):
            r = httpx.get(url, headers={"User-Agent": UA}, timeout=60, follow_redirects=False)
        if not r.is_redirect:
            return r
        url = urljoin(url, r.headers["location"])
    raise Blocked(f"too many redirects from {url}")


def doc_pages(content, ctype):
    if content[:5] == b"%PDF-" or "pdf" in ctype:
        doc = pymupdf.open(stream=content, filetype="pdf")
        return [page.get_text() for page in doc]
    return None


def page_pictures(content, pages):
    """A scanned PDF has no text to read: save its first pages as pictures the checker can look at."""
    if sum(map(len, pages)) >= SCAN_CHARS_PER_PAGE * len(pages):
        return []
    folder = STATE / "pictures" / hashlib.sha256(content).hexdigest()[:16]
    folder.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(stream=content, filetype="pdf")
    paths = [folder / f"page-{n + 1}.png" for n in range(min(PICTURE_PAGES, len(doc)))]
    for n, path in enumerate(paths):
        doc[n].get_pixmap(dpi=80).save(path)
    return [str(path) for path in paths]


def fetch(url):
    """Open one address. Returns {kind, finalUrl, status, title, text | pages, links}."""
    if m := GOOGLE_DOC.search(url):
        r = polite_get(f"https://docs.google.com/document/d/{m.group(1)}/export?format=txt")
        if r.status_code != 200 or "text/plain" not in r.headers.get("content-type", ""):
            return {"kind": "unreadable", "finalUrl": url, "status": r.status_code, "text": "Google Doc could not be read (login needed or removed)."}
        return {"kind": "google-doc", "finalUrl": url, "status": 200, "pages": [r.text]}
    if m := DRIVE_FILE.search(url):
        url = f"https://drive.google.com/file/d/{m.group(1)}/view"  # robots.txt allows /file, not the download address
    if re.search(r"\.(pdf|docx?)(\?|$)", url, re.I):
        return fetch_file(url)
    return fetch_page(url)


def fetch_file(url):
    r = polite_get(url)
    ctype = r.headers.get("content-type", "")
    pages = doc_pages(r.content, ctype) if r.status_code == 200 else None
    if pages is None:
        return fetch_page(url) if r.status_code == 200 and "html" in ctype else {
            "kind": "unreadable", "finalUrl": str(r.url), "status": r.status_code, "text": f"HTTP {r.status_code}, {ctype}"}
    return {"kind": "pdf", "finalUrl": str(r.url), "status": 200, "pages": pages,
            "pictures": page_pictures(r.content, pages)}


def fetch_page(url):
    check_robots(url)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--mute-audio"])
        try:
            page = browser.new_context(user_agent=UA, viewport={"width": 1280, "height": 1600}).new_page()
            page.route("**/*", lambda route: route.abort() if route.request.resource_type in HEAVY else route.continue_())
            download = []
            page.on("download", lambda d: download.append(d.url))
            with site_turn(urlparse(url).netloc):
                try:
                    resp = page.goto(url, wait_until="domcontentloaded", timeout=30000)
                except Exception as e:
                    if not download and "Download is starting" not in str(e):
                        raise
                    download = download or [url]  # the error can arrive before the download event does
                    resp = None
                if resp:
                    try:
                        page.wait_for_load_state("networkidle", timeout=6000)
                    except Exception:
                        pass  # chatty sites never go quiet; what is drawn so far is enough
            if download:
                return fetch_file(download[0])
            if page.url != url:
                check_robots(page.url)
            if "pdf" in (resp.headers.get("content-type", "") if resp else ""):
                return fetch_file(page.url)
            if "drive.google.com" in page.url:
                page.wait_for_timeout(3000)
            links = page.evaluate(LINKS_JS)
            if "/folders/" in page.url:
                links = [[name, f"https://drive.google.com/file/d/{ident}/view"] for ident, name in page.evaluate(DRIVE_ROWS_JS)] + links
            text = page.inner_text("body")
            if "drive.google.com/file" in page.url:
                text = "\n".join(line for line in text.splitlines() if not DRIVE_NOISE.fullmatch(line.strip()))
            for frame in page.frames[1:]:
                try:
                    links += frame.evaluate(LINKS_JS)
                    inner = frame.inner_text("body", timeout=2000).strip()
                    text += f"\n[inside a frame: {frame.url[:120]}]\n{inner}" if inner else ""
                except Exception:
                    continue  # ad and tracker frames often refuse; the page itself is already read
            unique = list({link[1]: link for link in reversed(links)}.values())[::-1]
            return {"kind": "page", "finalUrl": page.url, "status": resp.status if resp else 0, "title": page.title(),
                    "text": re.sub(r"\n\s*\n+", "\n", text), "links": unique}
        finally:
            browser.close()


def matching_lines(text, rx, where=""):
    return [f"{where}{line.strip()[:260]}" for line in text.splitlines() if rx.search(line)]


def show(result, rx):
    print(f"ADDRESS: {result['finalUrl']}\nHTTP: {result['status']}")
    if "pages" in result:
        pages = result["pages"]
        print(f"TYPE: {result['kind']}, {len(pages)} page(s), {sum(map(len, pages))} characters of text")
        if result.get("pictures"):
            print("This file is a scan. Look at these pictures of its first pages with the Read tool:\n" + "\n".join(result["pictures"]))
        if rx:
            found = [hit for n, t in enumerate(pages, 1) for hit in matching_lines(t, rx, f"p.{n}: ")]
            print(f"--- {len(found)} MATCHING LINES ---\n" + "\n".join(found[:MAX_MATCHES]))
        else:
            print("--- FIRST PAGES ---\n" + "\n".join(pages[:DOC_FIRST_PAGES])[:DOC_LIMIT])
            print("--- Run again with a regex to search every page of this file (free). ---")
        return
    if result["kind"] == "unreadable":
        print(result["text"])
        return
    print(f"TITLE: {result['title']}")
    links = result["links"]
    if rx:
        lines = matching_lines(result["text"], rx)
        print(f"--- {len(lines)} MATCHING LINES ---\n" + "\n".join(lines[:MAX_MATCHES]))
        chosen = [link for link in links if rx.search(" ".join(link))]
    else:
        print(f"--- TEXT ---\n{result['text'][:TEXT_LIMIT]}")
        chosen = [link for link in links if RELEVANT.search(" ".join(link))]
    print(f"--- LINKS ({len(chosen)} {'matching' if rx else 'that look relevant'} of {len(links)}; run again with a regex to search all, free) ---")
    print("\n".join(f"{text} -> {href}" for text, href in chosen[:MAX_LINKS]))


def run(pair, checker, url, rx):
    key = hashlib.sha256(url.encode()).hexdigest()[:20] + ".json"
    store, mine = STATE / "pages" / key, STATE / "opened" / f"{pair}-{checker}" / key
    store.parent.mkdir(parents=True, exist_ok=True)
    mine.parent.mkdir(parents=True, exist_ok=True)
    if mine.exists():
        print("[already opened: free]")
        return show(json.loads(store.read_text()), rx)
    used = len(list(mine.parent.glob("*.json")))
    if used >= MAX_LOADS:
        print(f"BUDGET USED UP: {MAX_LOADS} page loads. Give your answer now.")
        return None
    outcome = "ok"
    try:
        result = json.loads(store.read_text()) if store.exists() else fetch(url)
    except Blocked as e:
        print(f"BLOCKED BY ROBOTS.TXT, not opened (free): {e}")
        result, outcome = None, "blocked"
    except Exception as e:
        result, outcome = {"kind": "unreadable", "finalUrl": url, "status": 0, "text": f"COULD NOT LOAD: {type(e).__name__}: {str(e)[:200]}"}, "failed"
    with open(STATE / "log.jsonl", "a") as log:
        log.write(json.dumps({"at": datetime.now().astimezone().isoformat(timespec="seconds"), "pair": pair, "checker": checker,
                              "url": url, "outcome": outcome, "finalUrl": result and result["finalUrl"],
                              "status": result and result["status"]}) + "\n")
    if result is None:
        return None
    if outcome == "ok":
        store.write_text(json.dumps(result, ensure_ascii=False))
        mine.write_text(json.dumps({"url": url}))
    print(f"[page load {used + 1} of {MAX_LOADS}]")
    return show(result, rx)


def main():
    if len(sys.argv) not in (4, 5) or not re.fullmatch(r"[RL]\d{2}", sys.argv[1]) or not re.fullmatch(r"[a-z]\w{0,5}", sys.argv[2]):
        sys.exit("usage: browse.py <pair-id> <checker-id> <url> [regex]")
    run(sys.argv[1], sys.argv[2], sys.argv[3], re.compile(sys.argv[4], re.I) if len(sys.argv) == 5 else None)


if __name__ == "__main__":
    main()
