"""Handbook search (owed3 600, Dec 19 2026): for every "Not found online" pair, look for the parent-rights notice
inside parent/student handbooks and on school sites, in the pair's language.

Same polite fetcher as the district crawl (robots.txt honored, 1 request/sec/host, cached, UA says who I am).
Nothing here changes a verdict. It writes rows; `apply.py` turns rows into notices; publish.py decides.

  FN_DATA_DIR=<scratch> python pipeline/handbook/search.py [--seeds seeds.json] [--only CDS7 ...]

Reads: public-data/live/findings.json (the pairs), the district crawl's cached pages (read only, never refetched),
       the fn5 school-site pilot's cached pages, and `seeds.json` (extra pages to read: pages a web search showed).
Writes: <out>/handbook-search.json
"""
from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "pipeline" / "crawl"))

HOME = Path.home() / "Hackathons"
MAIN_DATA = HOME / "_data" / "fairnotice"
PILOT_DATA = MAIN_DATA / "work" / "fn5-schools" / "data"
OUT = Path(os.environ.get("FN_DATA_DIR") or MAIN_DATA / "work" / "owed3-handbook" / "data")
os.environ["FN_DATA_DIR"] = str(OUT)

from fncrawl import classify as K  # noqa: E402
from fncrawl.fetch import Fetcher, DOC_EXT  # noqa: E402
from fncrawl.keywords import LANG_RE  # noqa: E402,F401
from fncrawl.links import extract_links_ctx, norm_url  # noqa: E402
from fncrawl.names import NAME_TO_ISO  # noqa: E402
from selectolax.lexbor import LexborHTMLParser  # noqa: E402

CURRENT_YEARS = ("2026-27", "2025-26")
MAX_NEW_DOCS = 45        # documents opened per district (and its schools), on top of what the crawl already opened
MAX_NEW_PAGES = 14       # pages opened per district beyond the crawl's cached pages (seed pages + one hop)
WIDE = re.compile(r"handbook|manual|padres|familia|parent|famil|espa[nñ]ol|spanish|chinese|中文|hebrew|annual|notif|rights|derechos|"
                  r"packet|first.?day|enrol|registr|forms?\b|policies|compliance|guide|gu[ií]a|aviso|disclosure", re.I)
HOP = re.compile(r"parent|famil|handbook|forms|policies|compliance|documents?|resources|padres|espa[nñ]ol|spanish|students?|notices?|rights", re.I)
SKIP_URL = re.compile(r"\.(jpe?g|png|gif|svg|mp4|mov|css|js|ico|zip)(\?|$)|facebook\.com|twitter\.com|instagram\.com|youtube\.com|mailto:", re.I)
DOCLIKE = re.compile(r"drive\.google\.com/file|docs\.google\.com/(document|file)|flippingbook|heyzine|issuu|\.(pdf|docx?)(\?|#|$)", re.I)


def sha(url: str) -> str:
    return hashlib.sha1(url.encode()).hexdigest()


def pairs_from_findings(path: Path):
    rows = json.loads(path.read_text(encoding="utf-8"))
    out: dict[str, list[str]] = {}
    for r in rows:
        if r["verdict"] == "Not found online":
            out.setdefault(r["districtCds"], []).append(r["language"])
    return out


def old_cache_fetchers():
    """Read-only access to the pages the earlier crawls already saved."""
    return [Fetcher(concurrency=1, cache_dir=MAIN_DATA / "crawl" / "cache"), Fetcher(concurrency=1, cache_dir=PILOT_DATA / "crawl" / "cache")]


def read_old_page(olds, url: str):
    for f in olds:
        meta, body = f._key(url.split("#")[0])
        if meta.exists() and body.exists():
            m = json.loads(meta.read_text())
            if m.get("status") == 200 and not m.get("robots_override"):
                return body.read_bytes().decode("utf-8", "replace")
    return None


def old_class(url: str):
    for d in (MAIN_DATA / "crawl" / "docs_cache", PILOT_DATA / "crawl" / "docs_cache", K.DOCS):
        p = d / (sha(url) + ".json")
        if p.exists():
            return json.loads(p.read_text())
    return None


def visited_pages(cds7: str):
    """Pages the district crawl read (every candidates* folder), and the school sites the pilot read."""
    out: dict[str, str] = {}
    for base in (MAIN_DATA / "crawl", PILOT_DATA / "crawl"):
        for d in base.glob("candidates*"):
            p = d / f"{cds7}.json"
            if p.exists():
                for v in json.loads(p.read_text()).get("visited", []):
                    out.setdefault(v[0], "district")
    return list(out)


def school_sites(cds14: str, languages: list[str]):
    """School sites (from the CDE directory, via the pilot's targets) of schools at 15%+ in one of the pair languages."""
    t = json.loads((MAIN_DATA / "work" / "fn5-schools" / "targets.json").read_text())
    return {r["school"]: (r["site"], r["schoolName"]) for r in t if r["district"] == cds14 and r["language"] in languages and r["site"]}


def pilot_visited(school_cds: str):
    p = PILOT_DATA / "crawl" / "candidates" / f"{school_cds}.json"
    if not p.exists():
        return []
    return [v[0] for v in json.loads(p.read_text()).get("visited", [])]


def honor_robots(row: dict) -> dict:
    """An older crawl downloaded some files although robots.txt said no (robots_override). The district pipeline never counts them
    (pick.py); neither does this search. Returns a copy that reads as "blocked by robots.txt, not opened"."""
    if not (row.get("robots_override") or row.get("robots_blocked")):
        return row
    return {**row, "fetched": False, "robots_blocked": True, "kind": None, "contains_notice": False, "languages": [], "strong_hits": 0, "first_text": ""}


async def classify(f: Fetcher, cand: dict):
    cached = old_class(cand["url"])
    if cached is not None:
        return honor_robots(cached), False
    try:
        row = await K.classify_one(f, cand)
    except Exception as e:  # noqa: BLE001 - a bad file must not stop the run
        row = dict(url=cand["url"], format="unknown", fetched=False, reason=f"crash {type(e).__name__}: {str(e)[:100]}")
    (K.DOCS / (sha(cand["url"]) + ".json")).write_text(json.dumps(row))
    return row, True


def summarize(row: dict, where: str, source_page: str, link_text: str):
    return {"url": row["url"], "where": where, "sourcePage": source_page, "linkText": link_text[:160], "format": row.get("format"),
            "fetched": bool(row.get("fetched")), "robotsBlocked": bool(row.get("robots_blocked")), "reason": row.get("reason") or row.get("fetch_error"),
            "kind": row.get("kind"), "schoolYear": row.get("school_year"), "languages": row.get("languages") or [],
            "langPrimary": row.get("lang_primary"), "containsNotice": row.get("contains_notice"), "strongHits": row.get("strong_hits"),
            "pages": row.get("pages"), "firstText": (row.get("first_text") or "")[:240]}


async def do_unit(f, olds, label, where, cds7, pages, seeds, new_budget):
    """One district site (where='district') or one school site (where='school'). Returns rows."""
    page_html: dict[str, str] = {}
    new_pages = 0
    host_ok = {urlparse(u).netloc.lower().removeprefix("www.") for u in pages + seeds}
    for url in list(dict.fromkeys(seeds + pages)):
        h = read_old_page(olds, url)
        if h is None and url in seeds and new_pages < MAX_NEW_PAGES and not DOC_EXT.search(url):
            r = await f.get(url, is_doc=False)
            new_pages += 1
            h = r.text() if r.ok else None
        if h:
            page_html[url] = h
    # one hop from the seed pages: parent / handbook / forms pages on the same site
    hop = []
    for url in seeds:
        h = page_html.get(url)
        if not h:
            continue
        for u, text, _ in extract_links_ctx(LexborHTMLParser(h), url):
            if SKIP_URL.search(u) or DOCLIKE.search(u) or u in page_html or not HOP.search(text + " " + u):
                continue
            if urlparse(u).netloc.lower().removeprefix("www.") in host_ok:
                hop.append(u)
    for url in list(dict.fromkeys(hop))[: max(0, MAX_NEW_PAGES - new_pages)]:
        r = await f.get(url, is_doc=False)
        if r.ok:
            page_html[url] = r.text()
    cands: dict[str, dict] = {}
    for url, h in page_html.items():
        for u, text, label_above in extract_links_ctx(LexborHTMLParser(h), url):
            if SKIP_URL.search(u) or not DOCLIKE.search(u):
                continue
            if not WIDE.search(f"{text} {label_above} {u}"):
                continue
            cands.setdefault(norm_url(u), dict(url=u, link_text=f"{text} {label_above}".strip(), page_url=url, depth=1, kind="pdf", lang_hints=[], year_hints=[], notice_score=1))
    for u in seeds:  # a seed that is itself a file
        if DOCLIKE.search(u):
            cands.setdefault(norm_url(u), dict(url=u, link_text="", page_url="(search lead)", depth=0, kind="pdf", lang_hints=[], year_hints=[], notice_score=2))
    rows, opened = [], 0
    for c in cands.values():
        pre = old_class(c["url"])
        if pre is None and opened >= new_budget:
            continue
        row, fresh = await classify(f, c)
        opened += 1 if fresh else 0
        rows.append(summarize(row, where, c["page_url"], c["link_text"]))
    return rows, dict(label=label, pagesRead=len(page_html), newPages=new_pages, docsFound=len(cands), docsOpenedNow=opened)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--findings", default=str(ROOT / "public-data/live/findings.json"))
    ap.add_argument("--seeds", default=str(HERE / "seeds.json"))
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--out", default=str(OUT / "handbook-search.json"))
    a = ap.parse_args()
    pairs = pairs_from_findings(Path(a.findings))
    seeds = json.loads(Path(a.seeds).read_text()) if Path(a.seeds).exists() else {}
    olds = old_cache_fetchers()
    f = Fetcher(concurrency=8)
    result = {}
    for cds14, langs in sorted(pairs.items()):
        cds7 = cds14[:7]
        if a.only and cds7 not in a.only:
            continue
        rows, units = [], []
        r, u = await do_unit(f, olds, "district", "district", cds7, visited_pages(cds7), seeds.get(cds7, []), MAX_NEW_DOCS)
        rows += r; units.append(u)
        for sc, (site, name) in school_sites(cds14, langs).items():
            ss = seeds.get(sc[:14], [])
            pv = pilot_visited(sc)
            if not pv and not ss:
                units.append(dict(label=f"school {name}", skipped="no pilot pages and no lead")); continue
            r, u = await do_unit(f, olds, f"school {name}", "school", sc, pv, ss, 10)
            rows += r; units.append(u)
        result[cds14] = dict(languages=langs, units=units, docs=rows)
        print(cds7, [u.get("label") for u in units][:3], len(rows), flush=True)
        Path(a.out).write_text(json.dumps(result, indent=1))
    await f.close()


if __name__ == "__main__":
    asyncio.run(main())
