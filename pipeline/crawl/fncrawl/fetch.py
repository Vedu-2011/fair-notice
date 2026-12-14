"""Polite, cached, resume-safe fetcher. 1 request/sec per host, robots.txt obeyed for HTML pages.

Robots rule (planner decision Dec 13, 2026): robots.txt is HONORED for every fetch, pages and documents alike.
ROBOTS_MODE=honor (default) never fetches a disallowed URL. ROBOTS_MODE=all reproduces the Dec 12 run, which
downloaded disallowed PDFs/DOCs anyway and logged them with robots_override=true. Never use "all" for new fetches;
it exists only so the old output can be rebuilt and compared. Old cached bodies that were fetched that way are
treated as blocked when the mode is honor.
"""
from __future__ import annotations
import asyncio, hashlib, json, re, time
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlparse, urljoin
from urllib.robotparser import RobotFileParser
import httpx
from .paths import CACHE

UA = "FairNoticeResearch/0.1 (student project)"
import os
HOST_DELAY = float(os.environ.get("FN_HOST_DELAY", "1.0"))   # never below 1 s; a slow retry run sets it higher
HOST_DELAY = max(1.0, HOST_DELAY)
RETRY_429 = os.environ.get("FN_RETRY429") == "1"   # re-ask URLs that got 429 earlier
ROBOTS_MODE = os.environ.get("ROBOTS_MODE", "honor").strip().lower()
if ROBOTS_MODE not in ("honor", "all"): raise SystemExit(f"ROBOTS_MODE must be honor or all, not {ROBOTS_MODE!r}")
HTML_CAP = 3_000_000
PDF_CAP = 60 * 1024 * 1024
DOC_EXT = re.compile(r"\.(pdf|docx?|pptx?)(\?|#|$)", re.I)

def gdrive_direct(url: str) -> str:
    if "/export?" in url or "drive.usercontent.google.com" in url:
        return url
    m = re.search(r"drive\.google\.com/file/d/([\w-]+)", url) or re.search(r"drive\.google\.com/(?:open|uc)\?[^#]*id=([\w-]+)", url)
    if m:
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}"
    m = re.search(r"docs\.google\.com/document/d/([\w-]+)", url)
    if m:
        return f"https://docs.google.com/document/d/{m.group(1)}/export?format=pdf"
    return url

@dataclass
class Resp:
    url: str
    final_url: str
    status: int
    content_type: str
    path: Path | None      # body on disk
    error: str = ""
    from_cache: bool = False
    robots_override: bool = False   # fetched although robots.txt said no (only possible with ROBOTS_MODE=all)
    robots_blocked: bool = False    # not fetched because robots.txt said no
    @property
    def ok(self): return self.status == 200 and self.path is not None
    def text(self) -> str:
        if not self.path: return ""
        b = self.path.read_bytes()
        for enc in ("utf-8", "cp1252"):
            try: return b.decode(enc)
            except UnicodeDecodeError: pass
        return b.decode("utf-8", "replace")

class Fetcher:
    def __init__(self, concurrency: int = 24, cache_dir: Path = CACHE):
        self.cache = cache_dir
        self.sem = asyncio.Semaphore(concurrency)
        self.host_next: dict[str, float] = {}
        self.host_lock: dict[str, asyncio.Lock] = {}
        self.robots: dict[str, RobotFileParser | None] = {}
        self.client = httpx.AsyncClient(headers={"User-Agent": UA, "Accept": "text/html,application/pdf,*/*;q=0.8",
                                                 "Accept-Language": "en-US,en;q=0.8"},
                                        follow_redirects=True, timeout=httpx.Timeout(25, connect=12), max_redirects=6)
        self.insecure = httpx.AsyncClient(headers={"User-Agent": UA}, follow_redirects=True, verify=False,
                                          timeout=httpx.Timeout(25, connect=12), max_redirects=6)
    async def close(self):
        await self.client.aclose(); await self.insecure.aclose()

    def _key(self, url): 
        h = hashlib.sha1(url.encode()).hexdigest()
        host = urlparse(url).netloc.replace(":", "_") or "nohost"
        d = self.cache / host / h[:2]
        return d / (h + ".json"), d / (h + ".body")

    async def _wait(self, host: str):
        lock = self.host_lock.setdefault(host, asyncio.Lock())
        async with lock:
            now = time.monotonic()
            nxt = self.host_next.get(host, 0)
            if nxt > now: await asyncio.sleep(nxt - now)
            self.host_next[host] = time.monotonic() + HOST_DELAY

    async def robots_ok(self, url: str) -> bool:
        p = urlparse(url); base = f"{p.scheme}://{p.netloc}"
        if base not in self.robots:
            rp = RobotFileParser()
            try:
                r = await self.get(base + "/robots.txt", _robots=True)
                if r.status == 200: rp.parse(r.text().splitlines())
                elif 400 <= r.status < 500: rp.parse([])       # no robots = allowed
                else: rp = None                                 # 5xx: robots.txt exists but can't be read
            except Exception:
                rp = None                                       # timeout / network error
            self.robots[base] = rp
        rp = self.robots[base]
        # RFC 9309: a robots.txt that can't be reached means "assume everything is disallowed". Only the comparison mode (ROBOTS_MODE=all) fetches anyway.
        if rp is None: return ROBOTS_MODE == "all"
        return rp.can_fetch(UA, url)

    async def get(self, url: str, *, is_doc: bool | None = None, _robots: bool = False, refresh: bool = False) -> Resp:
        url = url.split("#")[0]
        meta_p, body_p = self._key(url)
        if meta_p.exists() and not refresh:
            m = json.loads(meta_p.read_text())
            if RETRY_429 and (m.get("status") == 429 or "http 429" in m.get("error", "")): m = None   # slow retry run: ask again
        else: m = None
        if m is not None:
            if m.get("robots_override") and ROBOTS_MODE == "honor":
                # An old run fetched this although robots.txt said no. Do not use that body now.
                return Resp(url, url, 0, "", None, "blocked by robots.txt", True, False, True)
            return Resp(url, m["final_url"], m["status"], m["content_type"], body_p if body_p.exists() else None,
                        m.get("error", ""), True, m.get("robots_override", False), m.get("robots_blocked", False))
        doc = DOC_EXT.search(url) is not None if is_doc is None else is_doc
        override = False
        # The file actually requested can be a different URL (a Drive "view" link becomes a "uc?export=download" link): both must be allowed.
        if not _robots and not (await self.robots_ok(url) and await self.robots_ok(gdrive_direct(url))):
            if doc and ROBOTS_MODE == "all": override = True
            else:
                return self._save(url, meta_p, body_p, url, 0, "", None, "blocked by robots.txt", blocked=True)
        async with self.sem:
            host = urlparse(url).netloc
            err, status, ctype, final, data = "", 0, "", url, None
            for attempt in range(3):
                await self._wait(host)
                try:
                    data, status, ctype, final = await self._stream(self.client, url, doc)
                    err = ""
                    if status < 500 and status != 429: break
                    err = f"http {status}"
                    await asyncio.sleep(2 * (attempt + 1))
                except httpx.HTTPError as e:
                    err = f"{type(e).__name__}: {str(e)[:100]}"
                    if isinstance(e, httpx.ConnectError) and "CERTIFICATE" not in str(e).upper() and "SSL" not in str(e).upper():
                        break      # DNS / refused: retrying will not help
                    if "CERTIFICATE" in str(e).upper() or "SSL" in str(e).upper():
                        try:
                            data, status, ctype, final = await self._stream(self.insecure, url, doc)
                            err = "ssl_unverified"; break
                        except httpx.HTTPError as e2:
                            err = f"ssl: {type(e2).__name__}"
                    await asyncio.sleep(1.5 * (attempt + 1))
            # A redirect can land on another host or path. If robots.txt there says no, drop the body.
            if data is not None and final != url and not _robots and not await self.robots_ok(final):
                if ROBOTS_MODE == "all" and doc: override = True
                else: return self._save(url, meta_p, body_p, url, 0, "", None, "redirected to a page robots.txt disallows", blocked=True)
            return self._save(url, meta_p, body_p, final, status, ctype, data, err, override)

    async def _stream(self, client, url, doc):
        cap = PDF_CAP if doc else HTML_CAP
        async with client.stream("GET", gdrive_direct(url)) as r:
            ctype = r.headers.get("content-type", "").split(";")[0].strip().lower()
            if doc is False and ctype and not (ctype.startswith("text/") or "html" in ctype or "xml" in ctype or "json" in ctype):
                # a non-text file behind an html-looking link: keep as a doc, up to PDF cap
                cap = PDF_CAP
            buf = bytearray()
            async for chunk in r.aiter_bytes(65536):
                buf += chunk
                if len(buf) > cap:
                    return bytes(buf[:cap]), 413, ctype, str(r.url)   # too large -> treated as failure
            return bytes(buf), r.status_code, ctype, str(r.url)

    def _save(self, url, meta_p, body_p, final, status, ctype, data, err, override=False, blocked=False) -> Resp:
        meta_p.parent.mkdir(parents=True, exist_ok=True)
        if data is not None and status == 200:
            body_p.write_bytes(data)
        meta_p.write_text(json.dumps(dict(url=url, final_url=final, status=status, content_type=ctype,
                                          error=err, robots_override=override, robots_blocked=blocked, fetched=time.strftime("%Y-%m-%d"))))
        return Resp(url, final, status, ctype, body_p if (data is not None and status == 200) else None, err, False, override, blocked)
