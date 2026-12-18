"""Write notices.jsonl (lead's Notice contract), notices.extra.jsonl and coverage.md from candidates/ + docs_cache/ + labels + vera."""
from __future__ import annotations
import csv, hashlib, json, re, datetime as dt, collections
import os, pathlib
from .paths import ROOT
from .pick import district_docs, doc_row, best_per_language, RELEVANT, CURRENT, robots_mode, link_only_row
from .classify import select
from .ailabel import load_labels
from .names import LANG_NAMES
from .readability import readability_for, to_contract

TZ = dt.timezone(dt.timedelta(hours=-8))   # Pacific standard time in December

def iso_name(code):
    return LANG_NAMES.get(code) if code else None

def checked_at(r):
    ts = r.get("fetched_at") or r.get("checked_at")
    if ts:
        try: return dt.datetime.fromisoformat(ts).astimezone(TZ).isoformat(timespec="seconds")
        except ValueError: pass
    return dt.datetime.now(TZ).isoformat(timespec="seconds")

def out_dir(mode):
    """Outputs never overwrite the Dec 12 files: out-honor/ (published) or out-all/ unless FN_OUT_DIR says otherwise."""
    return pathlib.Path(os.environ["FN_OUT_DIR"]).expanduser() if os.environ.get("FN_OUT_DIR") else ROOT / f"out-{mode}"

def pdf_block(r):
    if r.get("format") != "pdf": return None
    p = r.get("pdf") or {}
    if not p.get("readable") or not (p.get("pages") or 0) > 0: return None
    out = dict(tagged=bool(p.get("tagged")), hasText=bool(p.get("has_text")), langSet=bool(p.get("lang")),
               titleSet=bool(p.get("title")), pages=int(p["pages"]))
    v = p.get("verapdf")
    if v and v.get("failedRules") is not None and v.get("passed") is not None: out["verapdf"] = dict(profile=v["profile"], passed=bool(v["passed"]), failedRules=int(v["failedRules"]))
    return out

def normalize_found_via(found_via, page_url):
    """"sitemap" means the FILE is listed in sitemap.xml. Older candidate files also said "sitemap" when only the PAGE came from the sitemap."""
    if found_via == "sitemap" and not re.search(r"sitemap[^/]*\.xml", page_url or "", re.I): return "district-page"
    return found_via or "district-page"

BILINGUAL_MIN_SHARE = 0.30   # a second language must be about a third of the text (the same 30% pick.RARE_MIN_SHARE uses); a glossary is not a translation

def extra_language_rows(r, n, e):
    """One file written in two languages ("Annual Notice - English & Spanish") is a posted copy in BOTH. The app's contract
    holds one language per notice row, so each extra language gets its own row for the same file. Only the first row carries
    the PDF checks and readability, so no file is counted twice in those numbers. Opened files only: the language was read from the text."""
    if n["kind"] not in ("annual-parent-rights", "handbook") or r.get("robots_skipped") or n.get("languageDetected") is None: return []
    out = []
    for code, share in sorted((r.get("lang_shares") or {}).items(), key=lambda kv: -kv[1]):
        name = iso_name(code)
        if code == r.get("lang_primary") or code not in (r.get("languages") or []) or not name or share < BILINGUAL_MIN_SHARE or name == n["languageDetected"]: continue
        nid = hashlib.sha1((n["id"] + "|" + code).encode()).hexdigest()[:16]
        row = {k: v for k, v in n.items() if k != "readability"}
        out.append((dict(row, id=nid, languageDetected=name, pdf=None), dict(e, id=nid, bestFor=[], extraLanguageOf=n["id"])))
    return out

def ai_change(r, c, mode):
    """Which published fields the AI label changed on this row, and what code alone would have said (None = code alone would not
    list it as a notice at all). Found by re-reading the same cached document with no AI label. Empty list = the AI changed nothing."""
    if not r.get("ai"): return [], None
    r0 = doc_row(r["url"], None, mode, c)
    if not r0 or r0.get("kind") not in RELEVANT:
        return ["kind"], None
    det0, det = iso_name(r0.get("lang_primary")), (None if r.get("language_verdict") == "Can't tell" else iso_name(r.get("lang_primary")))
    fields = [f for f, a, b in (("kind", r["kind"], r0["kind"]), ("schoolYear", r.get("school_year"), r0.get("school_year")), ("language", det, det0)) if a != b]
    return fields, dict(kind=r0["kind"], schoolYear=r0.get("school_year"), languageDetected=det0)

def district_rows(cds, labels, mode=None):
    d, rows = district_docs(cds, labels, mode)
    if d is None: return None, [], []
    cand = {c["url"]: c for c in d["candidates"]}
    best = best_per_language(rows)
    best_ids = {id(v): [k for k, b in best.items() if b is v] for v in best.values()}
    notices, extras = [], []
    for r in rows:
        if r.get("kind") not in RELEVANT: continue
        c = cand.get(r["url"], {})
        verdict = r.get("language_verdict")
        det = None if verdict == "Can't tell" else iso_name(r.get("lang_primary"))
        hint = (c.get("lang_hints") or [None])[0]
        nid = hashlib.sha1((cds + "|" + r["url"]).encode()).hexdigest()[:16]
        n = dict(id=nid, districtCds=cds + "0000000", kind=r["kind"], languageClaimed=iso_name(hint) or hint,
                 languageDetected=det, schoolYear=r.get("school_year"), url=r["url"], format=r.get("format") or "html",
                 foundVia=normalize_found_via(c.get("found_via"), c.get("page_url")), checkedAt=checked_at(r), pdf=pdf_block(r))
        if n["format"] not in ("pdf", "html"): n["format"] = "html"
        if n["format"] == "html": n["pdf"] = None
        if r.get("robots_skipped"): n["pdf"] = None; n["checkSkipped"] = "robots"
        elif n["format"] == "pdf" and r.get("local_pdf"):
            rd = to_contract(readability_for(r["local_pdf"], det))
            if rd: n["readability"] = rd
        notices.append(n)
        ai_fields, code_only = ai_change(r, c, mode)
        extras.append(dict(aiFields=ai_fields, codeOnly=code_only, id=nid, cds=cds, languages=[iso_name(x) for x in (r.get("languages") or [])], languageVerdict=verdict,
                           bestFor=[iso_name(x) for x in best_ids.get(id(r), [])], containsNotice=bool(r.get("contains_notice")),
                           yearSource=r.get("year_source"), linkText=c.get("link_text"), pageUrl=c.get("page_url"), pages=r.get("pages"),
                           aiUsed=bool(r.get("ai")), robotsOverride=bool(r.get("robots_override") or r.get("robots_blocked")), robotsSkipped=bool(r.get("robots_skipped")), localPdf=r.get("local_pdf")))
        for xn, xe in extra_language_rows(r, n, extras[-1]):
            notices.append(xn); extras.append(xe)
    return d, notices, extras

def district_health(d, mode):
    """How completely the crawler read one district, for the "Not found online" gate in publish. Crawl-time counts come from the
    candidates file (new crawls only). `unopened` lists notice-looking files the crawler knows about but never read."""
    h = dict(d.get("health") or {})
    h["recorded"] = bool(d.get("health"))
    unopened = []
    for c in select(d["candidates"], cap=10**6):      # every file the crawler would have downloaded, not only the first 40
        if not ((c.get("notice_score") or 0) > 0 or c.get("lang_hints")): continue
        cp = ROOT / "docs_cache" / (hashlib.sha1(c["url"].encode()).hexdigest() + ".json")
        row = json.loads(cp.read_text()) if cp.exists() else None
        robots_skipped = bool(row) and robots_mode(mode) == "honor" and bool(row.get("robots_override") or row.get("robots_blocked"))
        if row and row.get("fetched"): continue                           # opened files are read
        if robots_skipped and link_only_row(row, c).get("kind") in RELEVANT: continue   # robots-skipped files of a kept kind are link-only rows in notices.jsonl
        unopened.append(dict(linkText=(c.get("link_text") or "")[:120], url=c["url"], languages=[iso_name(x) or x for x in c.get("lang_hints") or []],
                             years=list(c.get("year_hints") or []), why="robots.txt" if robots_skipped else (row or {}).get("reason") or "never downloaded"))
    h["unopened"] = unopened[:40]
    return h

def build(mode, cds_list=None, labels=None):
    """Walk every district once for one robots mode. Returns everything the writers need; writes nothing."""
    labels = load_labels() if labels is None else labels
    drows = list(csv.DictReader(open(ROOT / "districts.csv")))
    if cds_list: drows = [x for x in drows if x["cds"] in set(cds_list)]
    n_out, e_out = [], []
    cov = collections.Counter(); by_year = collections.Counter(); by_lang = collections.Counter(); fails = collections.Counter()
    per_district, health = {}, {}
    for x in drows:
        cds = x["cds"]; d, notices, extras = district_rows(cds, labels, mode)
        if d is None:
            cov["not in this run"] += 1
            if x.get("site_verified") == "yes" and int(x["enrollment"] or 0) >= 1000: fails["not crawled yet (>=1,000 students)"] += 1
            continue
        cov["crawled"] += 1
        if x.get("site_verified") == "yes": cov["site found"] += 1
        cur = [n for n in notices if n["schoolYear"] in CURRENT and n["kind"] in ("annual-parent-rights", "handbook")]
        if cur: cov["notice found (2026-27 or 2025-26)"] += 1
        if any(n["schoolYear"] == "2026-27" for n in cur): cov["notice found 2026-27"] += 1
        if any(n["kind"] in ("annual-parent-rights", "handbook") for n in notices) and not cur: cov["only an older/unknown-year notice"] += 1
        if x.get("site_verified") != "yes": fails["no verified district site"] += 1
        for n, e in zip(notices, extras):
            if n["kind"] == "uniform-complaint": continue
            by_year[n["schoolYear"] or "unknown"] += 1
            for l in (e["languages"] or [None]): by_lang[(l or "Can't tell", n["schoolYear"] in CURRENT)] += 1
        err = str(d.get("error") or "")
        few = (d.get("pages_fetched") or 0) <= 3 and not any(n["kind"] in ("annual-parent-rights", "handbook") for n in notices)
        if cur: verdict = "Found"
        elif few and not err: verdict = "Can't tell"; err = f"only {d.get('pages_fetched')} page(s) could be read (parked, empty, JavaScript-only or menu-less site)"
        elif err or any(n["kind"] in ("annual-parent-rights", "handbook") for n in notices): verdict = "Can't tell"
        else: verdict = "Not found online"
        why = {"Found": "", "Can't tell": err or "only an older or no-year notice found", "Not found online": "crawl finished, no notice or handbook link found"}[verdict]
        if verdict == "Not found online": fails["Not found online: site read, no notice or handbook link found (or only forms)"] += 1
        if verdict == "Can't tell": fails["Can't tell: " + re.sub(r"only \d+ page", "only 1-3 page", why)[:90]] += 1
        years = sorted({n["schoolYear"] for n in cur}, reverse=True)
        per_district[cds] = dict(notice_verdict=verdict, why=why, notices=len(notices), current=len(cur), years=years,
                                 reason=(f"Annual notice or handbook for {' and '.join(years)} found." if cur else why),
                                 langs=sorted({l for e, n in zip(extras, notices) if n["schoolYear"] in CURRENT and n["kind"] in ("annual-parent-rights", "handbook") for l in e["languages"] if l}))
        n_out += notices; e_out += extras; health[cds] = district_health(d, mode)
    return dict(mode=mode, health=health, total=len(drows), notices=n_out, extras=e_out, per_district=per_district, cov=cov, by_year=by_year, by_lang=by_lang, fails=fails)

def stats(b):
    """The numbers shown side by side in coverage.md."""
    v = collections.Counter(p["notice_verdict"] for p in b["per_district"].values())
    pdfs = [n["pdf"] for n in b["notices"] if n["pdf"]]
    return dict(rows=len(b["notices"]), skipped=sum(1 for n in b["notices"] if n.get("checkSkipped")), found=v["Found"], notfound=v["Not found online"], cant=v["Can't tell"],
                pdfs=len(pdfs), tagged=sum(p["tagged"] for p in pdfs), vera_pass=sum(1 for p in pdfs if p.get("verapdf") and p["verapdf"]["passed"]),
                vera_n=sum(1 for p in pdfs if p.get("verapdf")))

def main(cds_list=None, mode=None):
    mode = robots_mode(mode)
    labels = load_labels()
    b = build(mode, cds_list, labels)
    other = build("all" if mode == "honor" else "honor", cds_list, labels)
    OUT_DIR = out_dir(mode); OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "notices.jsonl").write_text("".join(json.dumps(n, ensure_ascii=False) + "\n" for n in b["notices"]))
    (OUT_DIR / "notices.extra.jsonl").write_text("".join(json.dumps(e, ensure_ascii=False) + "\n" for e in b["extras"]))
    (OUT_DIR / "per_district.json").write_text(json.dumps(b["per_district"], indent=1))
    (OUT_DIR / "health.json").write_text(json.dumps(b["health"], ensure_ascii=False, indent=1))
    write_districts_csv(b["per_district"], OUT_DIR)
    write_coverage(b["total"], b["cov"], b["by_year"], b["by_lang"], b["fails"], b["notices"], OUT_DIR, mode, stats(b), stats(other))
    return len(b["notices"])

def write_districts_csv(per_district, OUT_DIR):
    rows = list(csv.DictReader(open(ROOT / "districts.csv")))
    extra = ["crawled", "notice_verdict", "notice_why", "current_notices", "current_years", "current_languages"]
    fields = [f for f in rows[0].keys() if f not in extra] + extra
    for r in rows:
        p = per_district.get(r["cds"])
        r.update(crawled="yes" if p else "no", notice_verdict=p["notice_verdict"] if p else "", notice_why=p["why"] if p else "",
                 current_notices=p["current"] if p else "", current_years=";".join(p["years"]) if p else "", current_languages=";".join(p["langs"]) if p else "")
    with open(OUT_DIR / "districts.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields); w.writeheader(); w.writerows(rows)

def write_coverage(total, cov, by_year, by_lang, fails, notices, OUT_DIR, mode="honor", mine=None, other=None):
    L = ["# Coverage — Fair Notice crawl", "", f"Generated {dt.datetime.now(TZ).isoformat(timespec='minutes')}. Robots mode of this file: **{mode}**. Verdicts are Found / Not found online / Can't tell. \"Not found online\" means my crawler did not find it; it does not say the district has none.", ""]
    if mine and other:
        h, a = (mine, other) if mode == "honor" else (other, mine)
        L += ["## robots.txt honored vs. not honored (same crawl, two ways to count it)", "",
              "\"Honored\" never uses a file whose download robots.txt disallowed: the row keeps its link evidence (link text and the page it was on) and the PDF checks are left empty. \"Not honored\" is the Dec 12 output, which opened those files anyway.", "",
              "| | Honored (published) | Not honored (old) |", "|---|---|---|",
              f"| Documents listed | {h['rows']} | {a['rows']} |", f"| of those, file not opened (robots) | {h['skipped']} | {a['skipped']} |",
              f"| Districts: Found | {h['found']} | {a['found']} |", f"| Districts: Not found online | {h['notfound']} | {a['notfound']} |", f"| Districts: Can't tell | {h['cant']} | {a['cant']} |",
              f"| PDFs checked | {h['pdfs']} | {a['pdfs']} |", f"| PDFs tagged (strict: /Marked true + structure tree) | {h['tagged']} | {a['tagged']} |",
              f"| PDFs that pass veraPDF PDF/UA-1 | {h['vera_pass']} of {h['vera_n']} | {a['vera_pass']} of {a['vera_n']} |", ""]
    L += ["## Districts", "", "| Count | What |", "|---|---|", f"| {total} | districts in California (NCES list) |"]
    for k in ("not in this run", "crawled", "site found", "notice found (2026-27 or 2025-26)", "notice found 2026-27", "only an older/unknown-year notice"):
        L.append(f"| {cov[k]} | {k} |")
    L += ["", "## Documents by school year (annual notice + handbooks)", "", "| Year | Documents |", "|---|---|"]
    for y, c in sorted(by_year.items()): L.append(f"| {y} | {c} |")
    L += ["", "## Documents by language (current year = 2026-27 or 2025-26)", "", "| Language | Current-year docs | Older / unknown year |", "|---|---|---|"]
    langs = sorted({l for l, _ in by_lang}, key=lambda l: -(by_lang[(l, True)] + by_lang[(l, False)]))
    for l in langs: L.append(f"| {l} | {by_lang[(l, True)]} | {by_lang[(l, False)]} |")
    L += ["", "## Failures by reason", "", "| Count | Reason |", "|---|---|"]
    for k, c in fails.most_common(): L.append(f"| {c} | {k} |")
    pdfs = [n["pdf"] for n in notices if n["pdf"]]
    if pdfs:
        L += ["", "## Screen-reader check (PDFs)", "", "| Count | Result |", "|---|---|",
              f"| {len(pdfs)} | PDFs opened and checked |",
              f"| {sum(p['tagged'] for p in pdfs)} | tagged (strict: /Marked true + structure tree) |",
              f"| {sum(p['hasText'] for p in pdfs)} | has a text layer |",
              f"| {sum(p['langSet'] for p in pdfs)} | document language set |",
              f"| {sum(p['titleSet'] for p in pdfs)} | title set |",
              f"| {sum(1 for p in pdfs if p.get('verapdf') and p['verapdf']['passed'])} / {sum(1 for p in pdfs if p.get('verapdf'))} | pass veraPDF PDF/UA-1 |"]
    (OUT_DIR / "coverage.md").write_text("\n".join(L) + "\n")

if __name__ == "__main__":
    import sys
    print(main([a for a in sys.argv[1:]] or None), "notices written")
