"""Step 2: per-district best-first crawl (<=3 hops) collecting candidate notice documents -> candidates/<cds>.json"""
import asyncio, csv, heapq, json, os, re, sys
from urllib.parse import urlparse
from .fetch import Fetcher
from .keywords import NOTICE_RE, NAV_RE, DOC_HOSTS, link_scores, languages_in, years_in, is_doc_url, squash
from .gaps import contextualize, is_translation_link
from .links import extract_links_ctx, norm_url, page_info, reg_domain
from .paths import ROOT

OUT = ROOT / "candidates"; OUT.mkdir(exist_ok=True)
MAX_PAGES = int(os.environ.get("FN_MAX_PAGES", "60"))   # pages read per district; the 500 re-crawl sets 250 so big districts are read to the end
MAX_DEPTH = 3
MAX_NOTICE_DEPTH = 5       # a page whose own link words say notice / translation is followed two clicks deeper (Irvine's annual-parent page sits 4 clicks down)
THIN_PAGE_CHARS = 400       # a notice page with less text than this (and no document links) was not really readable
SKIP_PATH = re.compile(r"/(calendar|events?|news|staff|directory|athletics|sports|lunch|menu|jobs|careers|employment|bid|bids|rfp|purchasing|login|search|tag|category|author|feed|wp-json|photo|gallery)(/|$|\?)", re.I)

def doc_kind(url):
    u = url.lower()
    if "drive.google.com" in u: return "gdrive"
    if "docs.google.com" in u: return "gdoc"
    if any(x in u for x in ("flippingbook", "heyzine", "issuu", "calameo", "fliphtml5", "anyflip", "yumpu")): return "flipbook"
    if re.search(r"\.pdf(\?|#|$)", u): return "pdf"
    if re.search(r"\.docx?(\?|#|$)", u): return "word"
    return "link"   # resolved at download time (finalsite resource-manager, edlio, etc.)

LOC = re.compile(r"<loc>\s*([^<\s]+)\s*</loc>", re.I)
SKIP_MAP = re.compile(r"news|event|calendar|image|photo|video|post-|staff|people|job|board-?docs|agenda", re.I)

async def sitemap_urls(f: Fetcher, site: str, max_fetches: int = 6) -> list[str]:
    """URLs listed in the district's sitemap.xml (follows a sitemap index a few levels, never more than max_fetches files)."""
    todo, out, n = [site.rstrip("/") + "/sitemap.xml"], [], 0
    while todo and n < max_fetches:
        u = todo.pop(0); n += 1
        r = await f.get(u, is_doc=False)
        if not r.ok: continue
        body = r.text()
        locs = [x.replace("&amp;", "&") for x in LOC.findall(body)]
        if "<sitemapindex" in body[:2000].lower():
            todo += [x for x in locs if not SKIP_MAP.search(x)][:4]
        else: out += locs
    return out

def main_text_chars(tree) -> int:
    """Characters of page text outside the menu, header and footer. Run after the links were read (it removes those parts)."""
    for n in tree.css("script,style,noscript,nav,header,footer"): n.decompose()
    return len(re.sub(r"\s+", " ", tree.body.text(separator=" ")).strip()) if tree.body else 0

SITEMAP_LINK = re.compile(r"site\s*-?map", re.I)

async def crawl_district(f: Fetcher, d: dict, sem: asyncio.Semaphore):
    cds, site = d["cds"], d["site_url"]
    outp = OUT / f"{cds}.json"
    if outp.exists(): return json.loads(outp.read_text())
    async with sem:
        base_dom = reg_domain(urlparse(site).netloc)
        site_host = urlparse(site).netloc.lower().removeprefix("www.")
        pq = [(0, 0, site + "/", 0, "", "")]  # (prio, tiebreak, url, depth, parent, text)
        seen_pages, cands, n, pages, visited = set(), {}, 0, 0, []
        fail = ""
        thin_notice_pages, failed_notice_pages, dropped_at_depth = [], [], []
        noticeish = set()      # pages whose own link words looked like a notice or a translation (priority alone cannot say: it also holds the depth)
        # sitemap seeds: only URLs whose own words look like a notice / handbook
        try: sm = await sitemap_urls(f, site)
        except Exception: sm = []
        sm_pages = set()
        for su in sm:
            if reg_domain(urlparse(su).netloc) != base_dom: continue
            notice, nav = link_scores("", su)
            if notice <= 0: continue
            if is_doc_url(su):
                nsu = norm_url(su)
                cands.setdefault(nsu, dict(url=nsu, link_text="", page_url=site + "/sitemap.xml", page_title="", depth=1, notice_score=notice, lang_hints=languages_in(su),
                                           year_hints=years_in(su), kind=doc_kind(su), page_notice=True, found_via="sitemap"))
            elif not SKIP_PATH.search(urlparse(su).path):
                n += 1; sm_pages.add(norm_url(su)); noticeish.add(norm_url(su)); heapq.heappush(pq, (-(notice * 10) - 5, n, su, 1, site, ""))
        while pq and pages < MAX_PAGES:
            prio, _, url, depth, parent, ltext = heapq.heappop(pq)
            nu = norm_url(url)
            if nu in seen_pages: continue
            seen_pages.add(nu)
            r = await f.get(url, is_doc=False)
            pages += 1
            if not r.ok or ("html" not in r.content_type and r.content_type):
                if depth == 0: fail = r.error or f"http {r.status}"
                elif nu in noticeish: failed_notice_pages.append(url)     # a page that looked like a notice page, but could not be read
                continue
            tree, title, h1 = page_info(r.text())
            visited.append([r.final_url, depth, title[:80]])
            page_ctx = squash(f"{title} {h1} {ltext} {r.final_url}")
            page_notice = bool(NOTICE_RE.search(page_ctx))
            ncand_before = len(cands)
            for lurl, ltext2, own_text, translation in contextualize(extract_links_ctx(tree, r.final_url), h1, ltext):
                nlu = norm_url(lurl)
                host = urlparse(lurl).netloc.lower()
                if page_notice and not translation and is_translation_link(own_text):   # a notice page's own "Translations" link
                    translation, ltext2 = True, f"{h1 or title} - {own_text}"[:240]
                notice, nav = link_scores(ltext2, lurl)
                langs = languages_in(own_text + " " + lurl)
                doc = is_doc_url(lurl)
                if doc:
                    keep = notice > 0 or (page_notice and (langs or re.search(r"\.pdf|flip-?book|heyzine|issuu", lurl, re.I)))
                    if keep and nlu not in cands:
                        cands[nlu] = dict(url=nlu, link_text=ltext2, page_url=r.final_url, page_title=title[:120], depth=depth + 1, notice_score=notice,
                                          lang_hints=langs, year_hints=years_in(ltext2 + " " + lurl), kind=doc_kind(lurl), page_notice=page_notice,
                                          found_via="district-page")   # "sitemap" only for files the sitemap.xml itself lists (seeds above)
                    continue
                # html page: follow?
                same = reg_domain(host) == base_dom
                if not same or SKIP_PATH.search(urlparse(lurl).path) or nlu in seen_pages: continue
                noticeish_link = notice > 0 or translation
                if depth + 1 > (MAX_NOTICE_DEPTH if noticeish_link else MAX_DEPTH):
                    if noticeish_link: dropped_at_depth.append(lurl)      # a notice / translation page too deep even for the notice allowance
                    continue
                same_host = host.removeprefix("www.") == site_host
                is_map = depth <= 1 and same_host and bool(SITEMAP_LINK.search(ltext2 + " " + urlparse(lurl).path))   # a visible site map lists every page
                follow = is_map or translation or notice > 0 or (nav and depth < 2 and (same_host or NAV_RE.search(host.split(".")[0]))) or (page_notice and langs and depth < MAX_DEPTH)
                if follow:
                    pr = -(notice * 10 + (3 if page_notice else 0) + nav + (6 if is_map else 0) + (12 if translation else 0)) + depth
                    n += 1
                    if notice > 0 or translation: noticeish.add(nlu)
                    heapq.heappush(pq, (pr, n, lurl, depth + 1, r.final_url, ltext2))
            if page_notice and len(cands) == ncand_before and main_text_chars(tree) < THIN_PAGE_CHARS: thin_notice_pages.append(r.final_url)   # heading only, or a viewer drawn by JavaScript
        unread = [(p_, u_) for p_, _, u_, _, _, _ in pq if norm_url(u_) in noticeish and norm_url(u_) not in seen_pages]
        health = dict(hit_cap=bool(pq) and pages >= MAX_PAGES, unread_notice_pages=len({norm_url(u_) for _, u_ in unread}),
                      dropped_at_depth=len(set(dropped_at_depth)), dropped_examples=sorted(set(dropped_at_depth))[:5], thin_notice_pages=len(set(thin_notice_pages)), failed_notice_pages=len(set(failed_notice_pages)), site_unreadable=bool(fail))
        res = dict(cds=cds, name=d["name"], site_url=site, pages_fetched=pages, error=fail, visited=visited, candidates=list(cands.values()), health=health)
        outp.write_text(json.dumps(res))
        return res

async def main(min_enroll: int, max_enroll: int, limit: int, only: set | None = None):
    rows = [r for r in csv.DictReader(open(ROOT / "districts.csv")) if r["site_verified"] == "yes" and min_enroll <= int(r["enrollment"]) < max_enroll
            and (only is None or r["cds"] in only)]
    rows = rows[:limit] if limit else rows
    conc = int(os.environ.get("FN_CONC", "50"))
    f, sem = Fetcher(concurrency=conc), asyncio.Semaphore(conc)
    done = 0
    async def run(d):
        nonlocal done
        try: res = await crawl_district(f, d, sem)
        except Exception as e:
            res = dict(cds=d["cds"], error=f"crash {type(e).__name__}: {e}", candidates=[])
        done += 1
        if done % 20 == 0: print(done, "/", len(rows), flush=True)
        return res
    await asyncio.gather(*[run(d) for d in rows])
    await f.close()
    print("finished", len(rows))

if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0].startswith("@"):
        asyncio.run(main(0, 10**9, 0, set(open(a[0][1:]).read().split()))); sys.exit()
    asyncio.run(main(int(a[0]) if a else 1000, int(a[1]) if len(a) > 1 else 10**9, int(a[2]) if len(a) > 2 else 0))
