"""Step 3+4: download each candidate, classify by CODE (language, year, kind), PDF screen-reader facts. AI only for cases code can't settle."""
from __future__ import annotations
import asyncio, json, re, shutil, sys, hashlib
from pathlib import Path
from selectolax.lexbor import LexborHTMLParser
from .fetch import Fetcher
from .links import doc_tab
from .dochelp import fetch_doc, pdf_text, save_pdf
from .keywords import languages_in, years_in, LANG_RE, squash
from .langid import lang_shares, primary_and_all
from .pdfcheck import pdf_facts
from .paths import ROOT

DOCS = ROOT / "docs_cache"; DOCS.mkdir(exist_ok=True)
STRONG_NOTICE = re.compile(r"48\s*980|annual\s+(?:parent\s+)?notifi?cation|annual\s+notice|notification\s+of\s+parent|parents?['’]?\s*rights|notificaci[oó]n\s+anual|derechos\s+de\s+los\s+padres"
                          r"|notificaciones\s+anuales|aviso\s+anual|anual\s+para\s+padres|derechos\s+y\s+responsabilidades\s+de\s+(?:los\s+)?(?:padres|familias)", re.I)
# A packet whose TITLE names the parent notices ("First Day Packet with Parent Notifications"). It counts as the annual notice
# only when the text really holds the notice (48980, or 3+ strong phrases).
PACKET_TITLE = re.compile(r"parent\s+notifications?|notifications?\s+(?:to|for)\s+parents|first[\s-]day\s+(?:packet|forms)|back[\s-]to[\s-]school\s+packet"
                          r"|notificaciones\s+(?:a|para)\s+(?:los\s+)?padres|derechos\s+y\s+responsabilidades", re.I)
HANDBOOK = re.compile(r"handbook|manual\s+(?:para\s+)?(?:padres|familia|del\s+estudiante)|gu[ií]a\s+para\s+(?:padres|familia)", re.I)
UNIFORM = re.compile(r"uniform\s+complaint|\bUCP\b|1312\.3|williams\s+(?:act|uniform)|quejas", re.I)
SOFT404 = re.compile(r"page not found|404|no longer exists|doesn.t exist|cannot be found|access denied|sign in to continue", re.I)
BIG_YEARS = re.compile(r"(20\d{2})\s*[-–—/]\s*(20)?(\d{2})")
FILE_LANG = {"es": ["spanish", "span", "_sp", "-sp", "espanol", "esp"], "zh": ["chinese", "chi_", "_chi", "mandarin", "cantonese", "_zh", "-zh", "ch_", "cn"], "vi": ["vietnamese", "viet", "_vi", "-vi", "vn"],
             "ko": ["korean", "kor", "_ko"], "ja": ["japanese", "jpn"], "ru": ["russian", "rus"], "hy": ["armenian", "arm"], "tl": ["tagalog", "filipino"],
             "hmn": ["hmong"], "pa": ["punjabi"], "ar": ["arabic"], "fa": ["farsi", "persian"], "km": ["khmer"]}

DATA_YEAR = re.compile(r"lcap|caaspp|sarc|dashboard|metrics?|data|enrollment|graduation|results|report", re.I)

def years_from_text(text: str):
    """Full school-year spans (2026-27 / 2026-2027). A year used as a data label ('2025-26 LCAP Metrics') is not the document's year."""
    ys = []
    for m in BIG_YEARS.finditer(text or ""):
        a, b = int(m.group(1)), int(m.group(3))
        if (a + 1) % 100 != b or not 2018 <= a <= 2027: continue
        near = (text[max(0, m.start() - 14):m.start()] + " " + text[m.end():m.end() + 14])
        if DATA_YEAR.search(near): continue
        ys.append(f"{a}-{b:02d}")
    return ys

def pick_year(first: str, rest: str, hints: list[str]):
    """Score each year: cover page counts most, then the first pages, then sampled later pages; a link/file-name year that the text confirms gets a bonus."""
    score: dict[str, float] = {}
    for y in years_from_text(first[:1800]): score[y] = score.get(y, 0) + 5
    for y in years_from_text(first[1800:]): score[y] = score.get(y, 0) + 2
    for y in years_from_text(rest): score[y] = score.get(y, 0) + 1
    if score:
        for h in hints:
            if h in score: score[h] += 4
        y = max(score, key=lambda k: (score[k], k))
        return y, ("text-cover" if y in years_from_text(first[:1800]) else "text")
    if hints: return max(hints), "link-text"
    return None, ""

def pick_year_with_hints(first: str, rest: str, hints: list[str]):
    """A year on the cover page wins. With no cover year, a year in the link text / file name beats years that only appear deeper in the text (those are usually references)."""
    if hints and not years_from_text(first[:1800]): return max(hints), "link-text"
    return pick_year(first, rest, hints)

SCAN_PAGES = 400      # was 60: a 137-page school handbook keeps its 48980 notice section near the back

def scan_pdf_text(local, pages: int = SCAN_PAGES) -> str:
    """Text of the first `pages` pages of a PDF, capped at 600k characters (enough for any handbook)."""
    import pymupdf
    d = pymupdf.open(local)
    try: return " ".join(d[i].get_text("text") for i in range(min(d.page_count, pages)))[:600000]
    finally: d.close()

RESCAN_MIN_HITS = 3

def rescan_handbooks(only_cds: set | None = None) -> dict:
    """Handbooks read before the cap was raised: look at ALL pages for the 48980 notice. Rows are updated in docs_cache
    (the old answer is kept in contains_notice_before_rescan, so the change can be undone). No network."""
    stats = dict(checked=0, flipped=0)
    allowed = None
    if only_cds:
        allowed = set()
        for p in (ROOT / "candidates").glob("*.json"):
            d = json.loads(p.read_text())
            if d["cds"] in only_cds: allowed |= {hashlib.sha1(c["url"].encode()).hexdigest() for c in d["candidates"]}
    for p in DOCS.glob("*.json"):
        if allowed is not None and p.stem not in allowed: continue
        r = json.loads(p.read_text())
        if r.get("rescanned") and r.get("contains_notice") and (r.get("strong_hits") or 0) < RESCAN_MIN_HITS:   # flipped by the old, looser rule: undo it
            r["contains_notice"] = False; p.write_text(json.dumps(r)); stats["unflipped"] = stats.get("unflipped", 0) + 1
            continue
        if r.get("kind") != "handbook" or r.get("contains_notice") or r.get("rescanned") or not r.get("local_pdf") or (r.get("pages") or 0) <= 60: continue
        stats["checked"] += 1
        try: text = scan_pdf_text(r["local_pdf"])
        except Exception: continue
        strong = len(STRONG_NOTICE.findall(text)); contains = strong >= RESCAN_MIN_HITS   # one stray "48980" in a legal-reference line is not a notice section
        r.update(rescanned=True, contains_notice_before_rescan=bool(r.get("contains_notice")), strong_hits=strong, contains_notice=contains)
        if contains: stats["flipped"] += 1
        p.write_text(json.dumps(r))
    return stats

def kind_of(scan_text: str, link_text: str, url: str, first_text: str, pages: int | None = None):
    """Kind comes from the doc's own title first (link text, file name, cover page), then from its body. Returns (kind, strong_hits, contains_notice)."""
    name = squash(url.rsplit("/", 1)[-1])
    title = f"{link_text} {name} {first_text[:500]}"
    strong = len(STRONG_NOTICE.findall(scan_text))
    contains = bool(re.search(r"48\s*980", scan_text)) or strong >= 3
    if UNIFORM.search(title) and not re.search(r"48\s*980", first_text[:3000]): k = "uniform-complaint"
    elif HANDBOOK.search(title) and (pages is None or pages >= 8 or contains): k = "handbook"
    elif STRONG_NOTICE.search(title) or (contains and PACKET_TITLE.search(title)): k = "annual-parent-rights"
    elif re.search(r"48\s*980", first_text[:3000]) or STRONG_NOTICE.search(first_text[:1500]): k = "annual-parent-rights"
    elif HANDBOOK.search(first_text[:1500]) and (pages is None or pages >= 8): k = "handbook"
    elif UNIFORM.search(first_text[:1500]): k = "uniform-complaint"
    else: k = "other"
    return k, strong, contains

def hint_lang(hints: list[str], text: str):
    return hints[0] if len(hints) == 1 else None

def page_title(b: bytes) -> str:
    t = LexborHTMLParser(b.decode("utf-8", "replace")).css_first("title")
    return re.sub(r"\s+", " ", t.text()).strip() if t else ""

def docx_text(b: bytes) -> str:
    import zipfile, io
    try:
        with zipfile.ZipFile(io.BytesIO(b)) as z:
            x = z.read("word/document.xml").decode("utf-8", "replace")
    except Exception: return ""
    x = re.sub(r"</w:p>", "\n", x)
    return re.sub(r"[ \t]+", " ", re.sub(r"<[^>]+>", "", x)).strip()[:60000]

def html_text(b: bytes) -> str:
    t = LexborHTMLParser(b.decode("utf-8", "replace"))
    for n in t.css("script,style,noscript,nav,header,footer"): n.decompose()
    return re.sub(r"\s+", " ", t.body.text(separator=" ") if t.body else "")[:20000]

async def classify_one(f: Fetcher, c: dict):
    url = c["url"]
    row = dict(url=url, link_text=c.get("link_text", ""), page_url=c.get("page_url", ""), depth=c.get("depth"), lang_hints=c.get("lang_hints", []),
               year_hints=c.get("year_hints", []), cand_kind=c.get("kind"), notice_score=c.get("notice_score"))
    gd = re.search(r"docs\.google\.com/document/d/([\w-]+)", url)
    tab = doc_tab(url) if gd else ""
    fetch_url = f"https://docs.google.com/document/d/{gd.group(1)}/export?format=txt" + (f"&tab={tab}" if tab else "") if gd else url
    r, kind = await fetch_doc(f, fetch_url)
    if kind == "html" and "heyzine.com/flip-book" in url:
        m = re.search(r'https?:(?:\\?/){2}[^"\' <]*heyzine\.com(?:\\?/)flip-book(?:\\?/)pdf(?:\\?/)[0-9a-f]+\.pdf', r.text())
        if m:
            row["flipbook_pdf"] = m.group(0).replace("\\/", "/")
            r, kind = await fetch_doc(f, row["flipbook_pdf"])
    row.update(final_url=r.final_url, http=r.status, fetch_error=r.error, robots_override=r.robots_override, robots_blocked=r.robots_blocked)
    if kind == "missing":
        row.update(format="unknown", fetched=False, reason=("too large (>60 MB)" if r.status == 413 else (r.error or f"http {r.status}")))
        return row
    data = r.path.read_bytes()
    if kind == "pdf":
        local = save_pdf(r.path, url)
        first, pages, extra = pdf_text(local, pages=(0, 1, 2))
        text = first
        scan_hit = ""
        try:
            import pymupdf
            scan_hit = scan_pdf_text(local)
        except Exception: pass
        shares = lang_shares(first + "\n" + extra)
        row.update(format="pdf", fetched=True, local_pdf=str(local), pages=pages, pdf=pdf_facts(local), text_chars=len(first), first_text=first[:1500])
    elif kind == "html":
        text = html_text(data); scan_hit = text; first, extra = text[:6000], text[6000:12000]
        row.update(format="html", fetched=True, text_chars=len(text), first_text=text[:1500], gdoc=bool(gd))
        shares = lang_shares(text)
        title = page_title(data)
        if len(text) < 200 and title and not SOFT404.search(title):
            # Reader pages (FlippingBook etc.) draw the text with JavaScript. The page title is all the code can read.
            text = title; scan_hit = title; first, extra = title, ""
            ls = languages_in(title); shares = {ls[0]: 1.0} if len(ls) == 1 else {}
            row.update(title_only=True, text_chars=len(title), first_text=title)
    elif kind == "office" and data[:2] == b"PK" and (text := docx_text(data)):
        scan_hit = text; first, extra = text[:6000], text[6000:12000]
        row.update(format="html", fetched=True, text_chars=len(text), first_text=text[:1500], source_format="docx")
        shares = lang_shares(text)
    elif kind == "other" and gd and (text := data.decode("utf-8", "replace").strip()):
        scan_hit = text; first, extra = text[:6000], text[6000:12000]
        row.update(format="html", fetched=True, text_chars=len(text), first_text=text[:1500], source_format="gdoc")
        shares = lang_shares(text)
    else:
        row.update(format="other", fetched=True, reason=f"unsupported file type ({kind})")
        return row
    if row.get("format") == "html" and not row.get("title_only") and (len(text) < 1200 or SOFT404.search(text[:500])):
        row.update(kind="other", soft404=True, reason="error page or stub"); row.setdefault("languages", []); return row
    primary, langs = primary_and_all(shares)
    link_years = list(dict.fromkeys(years_in(c.get("link_text", "")) + years_in_name(url) + list(c.get("year_hints", []))))
    year, ysrc = pick_year_with_hints(first, extra, link_years)
    k, strong, contains = kind_of(scan_hit or text, c.get("link_text", ""), url, text, row.get("pages"))
    row.update(lang_primary=primary, languages=langs, lang_shares={a: round(b, 2) for a, b in shares.items()}, school_year=year, year_source=ysrc, year_conflict=bool(year and link_years and year not in link_years),
               link_years=link_years, kind=k, strong_hits=strong, contains_notice=contains)
    return row

def years_in_name(url: str):
    return years_in(squash(url.split("?")[0]))

def select(cs: list[dict], cap: int = 40):
    """Only download candidates that look like a notice / handbook, or that carry a language label on a notice page."""
    keep = [c for c in cs if c.get("notice_score", 0) > 0 or c.get("lang_hints") or (c.get("page_notice") and c.get("kind") in ("pdf", "flipbook", "gdrive", "gdoc", "word"))]
    keep.sort(key=lambda c: (-c.get("notice_score", 0), c.get("depth", 9)))
    return keep[:cap]

MIN_FREE_BYTES = 12 * 10**9

async def main(cds_filter: set | None = None):
    cands = {}
    for p in sorted((ROOT / "candidates").glob("*.json")):
        d = json.loads(p.read_text())
        if cds_filter and d["cds"] not in cds_filter: continue
        for c in select(d["candidates"]): cands.setdefault(c["url"], c)
    f = Fetcher(concurrency=40)
    sem = asyncio.Semaphore(40)
    out = {}
    async def run(c):
        cp = DOCS / (hashlib.sha1(c["url"].encode()).hexdigest() + ".json")
        if cp.exists(): out[c["url"]] = json.loads(cp.read_text()); return
        async with sem:
            if shutil.disk_usage(ROOT).free < MIN_FREE_BYTES: return      # disk guard: stop fetching, rerun later (docs_cache is resume-safe)
            try: row = await classify_one(f, c)
            except Exception as e: row = dict(url=c["url"], format="unknown", fetched=False, reason=f"crash {type(e).__name__}: {str(e)[:100]}")
        cp.write_text(json.dumps(row)); out[c["url"]] = row
    await asyncio.gather(*[run(c) for c in cands.values()])
    await f.close()
    print("classified", len(out))

def rekind(only_cds: set | None = None) -> dict:
    """Re-read saved PDFs with the newer phrase lists (Spanish headings, packet titles). No network. Only ever turns
    "no notice inside" into "notice inside" and "other" into annual/handbook; the old answers stay in *_before_rekind."""
    stats = dict(checked=0, kind_changed=0, notice_flipped=0)
    allowed = None
    if only_cds:
        allowed = set()
        for p in (ROOT / "candidates").glob("*.json"):
            d = json.loads(p.read_text())
            if d["cds"] in only_cds: allowed |= {hashlib.sha1(c["url"].encode()).hexdigest() for c in d["candidates"]}
    for p in DOCS.glob("*.json"):
        if allowed is not None and p.stem not in allowed: continue
        r = json.loads(p.read_text())
        if r.get("rekinded") or r.get("kind") not in ("handbook", "other") or not r.get("local_pdf") or not Path(r["local_pdf"]).exists(): continue
        stats["checked"] += 1
        try: text = scan_pdf_text(r["local_pdf"])
        except Exception: continue
        k, strong, contains = kind_of(text, r.get("link_text", ""), r["url"], r.get("first_text", ""), r.get("pages"))
        upd = dict(rekinded=True, strong_hits=max(strong, r.get("strong_hits") or 0))
        if contains and not r.get("contains_notice"):
            upd.update(contains_notice=True, contains_notice_before_rekind=False); stats["notice_flipped"] += 1
        if k in ("annual-parent-rights", "handbook") and r.get("kind") == "other":
            upd.update(kind=k, kind_before_rekind="other"); stats["kind_changed"] += 1
        r.update(upd); p.write_text(json.dumps(r))
    return stats

if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "rekind":
        print(rekind(set(open(a[1][1:]).read().split()) if len(a) > 1 and a[1].startswith("@") else None)); sys.exit()
    if a and a[0] == "rescan-handbooks":
        print(rescan_handbooks(set(open(a[1][1:]).read().split()) if len(a) > 1 and a[1].startswith("@") else None)); sys.exit()
    asyncio.run(main(set(open(a[0][1:]).read().split()) if a and a[0].startswith("@") else None))
