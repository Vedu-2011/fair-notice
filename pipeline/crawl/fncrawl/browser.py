"""Headless-Chromium pass for the two cases plain HTTP cannot read:
  (i)  Google Drive folder pages (the file list is drawn with JavaScript),
  (ii) district sites whose pages are an empty shell until JavaScript runs (the "only 1-3 pages readable" sites).

Same rules as the plain crawler: robots.txt honored, 1 page load per second per host, same polite User-Agent, nothing logged in.
Rendered pages are cached in cache_rendered/ (never mixed with the plain-HTTP cache). Results go to candidates_browser/<cds>.json first,
then `merge` adds them to candidates/<cds>.json (the old file is saved once in candidates_before_browser/).

  python -m fncrawl.browser plan            # which districts will be rendered
  python -m fncrawl.browser run [limit]     # render them (resume-safe)
  python -m fncrawl.browser merge           # add what was found to candidates/
"""
from __future__ import annotations
import asyncio, csv, json, os, re, shutil, sys
from pathlib import Path
from urllib.parse import urlparse
from . import crawl
from .fetch import Fetcher, UA, HOST_DELAY
from .links import norm_url
from .keywords import link_scores, languages_in, years_in, squash
from .paths import ROOT

CACHE_R = ROOT / "cache_rendered"
OUT_B = ROOT / "candidates_browser"
BACKUP = ROOT / "candidates_before_browser"
DRIVE_FOLDER = re.compile(r"drive\.google\.com/(?:drive/)?(?:u/\d+/)?folders/([\w-]+)", re.I)
PAGE_TIMEOUT_MS = 25_000
IDLE_WAIT_MS = 5_000
MAX_DRIVE_ENTRIES = 300

class BrowserFetcher(Fetcher):
    """Fetcher whose HTML pages are rendered by Chromium. Robots.txt, sitemaps and documents still go through the plain, polite code path."""
    def __init__(self, browser, concurrency: int = 6):
        super().__init__(concurrency=concurrency, cache_dir=CACHE_R)
        self.browser = browser
        self.ctx = None

    async def start(self):
        self.ctx = await self.browser.new_context(user_agent=UA, java_script_enabled=True, ignore_https_errors=True, viewport={"width": 1280, "height": 900})
        async def lean(route):   # pictures, fonts and video are not needed to read links. Google pages break without them (Drive never shows the folder name), so those load fully.
            host = urlparse(route.request.url).netloc
            google = host.endswith(("google.com", "gstatic.com", "googleusercontent.com"))
            if route.request.resource_type in ("image", "media", "font") and not google: await route.abort()
            else: await route.continue_()
        await self.ctx.route("**/*", lean)

    async def close(self):
        if self.ctx: await self.ctx.close()
        await super().close()

    async def render(self, url: str) -> tuple[str, str]:
        page = await self.ctx.new_page()
        try:
            resp = await page.goto(url, wait_until="domcontentloaded", timeout=PAGE_TIMEOUT_MS)
            if resp is not None and resp.status >= 400: raise RuntimeError(f"http {resp.status}")     # an error page is not a page read
            if page.url != url and not await self.robots_ok(page.url): raise RuntimeError("redirected to a page robots.txt disallows")
            try: await page.wait_for_load_state("networkidle", timeout=IDLE_WAIT_MS)
            except Exception: pass     # chatty sites never go idle; what is drawn so far is enough
            return await page.content(), page.url
        finally:
            await page.close()

    async def get(self, url, *, is_doc=None, _robots=False, refresh=False):
        url = url.split("#")[0]
        plain = _robots or is_doc is not False or urlparse(url).path.lower().endswith((".xml", ".txt"))
        if plain: return await super().get(url, is_doc=is_doc, _robots=_robots, refresh=refresh)
        meta_p, body_p = self._key(url)
        if meta_p.exists() and not refresh:
            m = json.loads(meta_p.read_text())
            if m.get("status") == 200 or m.get("robots_blocked"): return self._resp(url, m, body_p)   # earlier render errors are tried again
        if not await self.robots_ok(url):
            return self._save(url, meta_p, body_p, url, 0, "", None, "blocked by robots.txt", blocked=True)
        async with self.sem:
            await self._wait(urlparse(url).netloc)
            try:
                html, final = await self.render(url)
            except Exception as e:
                from .fetch import Resp
                return Resp(url, url, 0, "", None, f"render {type(e).__name__}: {str(e)[:80]}")   # not cached: a retry may work
            return self._save(url, meta_p, body_p, final, 200, "text/html", html.encode("utf-8", "replace"), "")

    def _resp(self, url, m, body_p):
        from .fetch import Resp
        return Resp(url, m["final_url"], m["status"], m["content_type"], body_p if body_p.exists() else None, m.get("error", ""), True,
                    m.get("robots_override", False), m.get("robots_blocked", False))

async def _list_folder(f: BrowserFetcher, folder_id: str) -> tuple[str, list[dict]]:
    """(folder title, rows [{id, name}]) of one Drive folder page. Empty rows when the page is not a readable public folder."""
    url = f"https://drive.google.com/drive/folders/{folder_id}"
    if not await f.robots_ok(url): return "", []
    async with f.sem:
        await f._wait("drive.google.com")
        page = await f.ctx.new_page()
        try:
            await page.goto(url, wait_until="domcontentloaded", timeout=PAGE_TIMEOUT_MS)
            try: await page.wait_for_selector("tr[data-id], [data-id][aria-label]", timeout=9_000)
            except Exception: return "", []
            try: await page.wait_for_function("() => /Folder Path\\n(?!Name\\b|Download all)[^\\n]+/.test(document.body.innerText.slice(0, 800))", timeout=7_000)
            except Exception: pass     # the folder name can stay missing; the file names still count
            body = await page.evaluate("document.body.innerText.slice(0, 800)")
            m2 = re.search(r"Folder Path\n(?!Name\b|Download all)([^\n]+)", body)      # the breadcrumb is the folder's real name (the tab title is often just "Folder")
            title = m2.group(1).strip() if m2 else re.sub(r"\s*-\s*Google Drive\s*$", "", await page.title()).strip()
            if re.fullmatch(r"(Folder|Google Drive|Drive|My Drive)", title, re.I): title = ""
            items = await page.evaluate("""(self) => {
                const rows = [...document.querySelectorAll('tr[data-id]')];
                if (rows.length) return rows.map(e => ({id: e.getAttribute('data-id'), name: (e.innerText || '').split('\\n')[0]}));
                return [...document.querySelectorAll('div[data-id][aria-label]')].map(e => ({id: e.getAttribute('data-id'), name: e.getAttribute('aria-label')}));
            }""", folder_id)
        except Exception:
            return "", []
        finally:
            await page.close()
    out, seen = [], {folder_id}
    for it in items[:MAX_DRIVE_ENTRIES]:
        name = re.sub(r"^(?:PDF|Google Docs?|Google Slides|Folder|Word)[:,]?\s+", "", (it.get("name") or "").strip())
        if not it.get("id") or not name or it["id"] in seen or len(it["id"]) < 20: continue
        seen.add(it["id"]); out.append(dict(id=it["id"], name=name))
    return title, out

async def drive_walk(f: BrowserFetcher, folder_url: str, trail: str = "", depth: int = 0, budget: list | None = None) -> list[dict]:
    """File names + ids found in a Drive folder and its sub-folders (2 levels, at most 12 folder pages per starting folder).
    The folder trail ("Handbooks / 2026-27") is kept in the name, because the years and languages are often in the folder names.
    Only names are read; the files themselves are not opened here."""
    budget = [12] if budget is None else budget
    m = DRIVE_FOLDER.search(folder_url)
    if not m or budget[0] <= 0: return []
    budget[0] -= 1
    out = []
    title, rows = await _list_folder(f, m.group(1))
    if depth == 0 and title and title.lower() not in ("my drive", "google drive"): trail = title      # the folder's own name often holds the year ("Handbook 26-27")
    for e in rows:
        if re.search(r"\.(pdf|docx?|pptx?)$", e["name"], re.I):
            out.append(dict(e, name=(trail + " / " if trail else "") + e["name"], folder=False)); continue
        sub = await drive_walk(f, f"https://drive.google.com/drive/folders/{e['id']}", (trail + " / " if trail else "") + e["name"], depth + 1, budget) if depth < 2 else []
        if sub: out += sub                         # it was a folder
        else: out.append(dict(e, name=(trail + " / " if trail else "") + e["name"], folder=False))   # a Doc/Slides file or an empty folder
    return out

def drive_candidates(folder_url: str, entries: list[dict]) -> list[dict]:
    out = []
    for e in entries:
        u = f"https://drive.google.com/file/d/{e['id']}/view"
        notice, _ = link_scores(e["name"], "")
        out.append(dict(url=u, link_text=e["name"][:200], page_url=folder_url, page_title="Google Drive folder", depth=2, notice_score=notice, lang_hints=languages_in(e["name"]),
                        year_hints=years_in(e["name"]), kind="gdrive", page_notice=True, found_via="district-page", rendered=True))
    return out

def plan() -> dict:
    """Districts to render: the few-page sites, and every district that links to a Google Drive folder."""
    per = json.loads((ROOT / "out-honor" / "per_district.json").read_text()) if (ROOT / "out-honor" / "per_district.json").exists() else {}
    few = {c for c, p in per.items() if "page(s) could be read" in p.get("why", "")}
    folders: dict[str, list[str]] = {}
    for p in sorted((ROOT / "candidates").glob("*.json")):
        d = json.loads(p.read_text())
        for c in d.get("candidates", []):
            if DRIVE_FOLDER.search(c["url"]): folders.setdefault(d["cds"], []).append(c["url"])
    return dict(few=sorted(few), folders=folders)

async def run(limit: int = 0, only: set | None = None, conc: int = 6):
    from playwright.async_api import async_playwright
    pl = plan(); OUT_B.mkdir(exist_ok=True)
    rows = {r["cds"]: r for r in csv.DictReader(open(ROOT / "districts.csv"))}
    todo = [c for c in sorted(set(pl["few"]) | set(pl["folders"])) if (only is None or c in only)]
    todo = todo[:limit] if limit else todo
    crawl.OUT = OUT_B          # the plain crawler's best-first walk writes here instead of candidates/
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        f = BrowserFetcher(browser, concurrency=conc); await f.start()
        sem = asyncio.Semaphore(conc)
        async def one(cds):
            outp = OUT_B / f"{cds}.json"
            if outp.exists() and json.loads(outp.read_text()).get("complete"): return     # a half-written or crashed file is redone
            d = rows[cds]; res = dict(cds=cds, name=d["name"], site_url=d["site_url"], pages_fetched=0, error="", visited=[], candidates=[])
            try:
                if cds in pl["few"] and d["site_verified"] == "yes":
                    res = await crawl.crawl_district(f, dict(cds=cds, name=d["name"], site_url=d["site_url"]), sem)
                extra = []
                for fu in pl["folders"].get(cds, []):
                    entries = await drive_walk(f, fu)
                    res.setdefault("drive_folders", []).append(dict(url=fu, entries=len(entries)))
                    extra += drive_candidates(fu, entries)
                have = {c["url"] for c in res["candidates"]}
                res["candidates"] += [c for c in extra if c["url"] not in have]
                res["complete"] = True
            except Exception as e:
                res["error"] = f"browser crash {type(e).__name__}: {str(e)[:80]}"
            outp.write_text(json.dumps(res))
            print("done", cds, "pages", res.get("pages_fetched"), "cands", len(res["candidates"]), flush=True)
        await asyncio.gather(*[one(c) for c in todo])
        await f.close(); await browser.close()

def merge() -> dict:
    """Add browser-found candidates to candidates/<cds>.json. Keeps the old file once; never removes a candidate."""
    BACKUP.mkdir(exist_ok=True); stats = dict(districts=0, new_candidates=0, pages_added=0)
    for p in sorted(OUT_B.glob("*.json")):
        b = json.loads(p.read_text()); old_p = ROOT / "candidates" / p.name
        if not old_p.exists(): continue
        bk = BACKUP / p.name
        if not bk.exists(): shutil.copy2(old_p, bk)
        base = json.loads(bk.read_text())            # always merge onto the ORIGINAL, so a re-run gives the same result
        have = {norm_url(c["url"]) for c in base["candidates"]}
        add = []
        for c in b.get("candidates", []):
            if norm_url(c["url"]) in have: continue
            have.add(norm_url(c["url"])); add.append(dict(c, rendered=True))
        base["candidates"] += add
        base["pages_fetched"] = (base.get("pages_fetched") or 0) + (b.get("pages_fetched") or 0)
        base["rendered_pages"] = b.get("pages_fetched") or 0
        if b.get("pages_fetched") and not b.get("error"): base["error"] = ""
        if b.get("drive_folders"): base["drive_folders"] = b["drive_folders"]
        old_p.write_text(json.dumps(base))
        stats["districts"] += 1; stats["new_candidates"] += len(add); stats["pages_added"] += b.get("pages_fetched") or 0
    return stats

if __name__ == "__main__":
    a = sys.argv[1:]
    cmd = a[0] if a else "plan"
    if cmd == "plan":
        pl = plan(); print("few-page districts:", len(pl["few"]), "| districts with Drive folders:", len(pl["folders"]), "| folder links:", sum(map(len, pl["folders"].values())))
    elif cmd == "run": asyncio.run(run(int(a[1]) if len(a) > 1 else 0))
    elif cmd == "merge": print(merge())
