"""Publish step: crawl export + 15% engine output -> public-data/live/*.json (the lead's DataSet).

Two modes, picked automatically:
  FULL         CDE raw files (elsch25.txt, fepsch25.txt, cdenroll2526.txt) are in the raw folder:
               required languages come from the engine and every (district, language) gets a verdict.
  ACCESS-ONLY  raw files missing: districts + notices + PDF checks only. No language needs, no findings,
               manifest says languageData "pending". Nothing is invented.

Run:  python pipeline/publish/publish.py   (then validate with: npx tsx --conditions react-server pipeline/publish/validate-live.ts)
"""

import argparse
import csv
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import date, datetime
from pathlib import Path
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / "threshold"))
sys.path.insert(0, str(HERE))
import threshold as engine  # noqa: E402
import pdf_features  # noqa: E402
import vera_rules  # noqa: E402

DATA = Path.home() / "Hackathons" / "_data" / "fairnotice"
CURRENT_YEARS = ("2026-27", "2025-26")
DISTRICT_YEAR = "2024-25"  # NCES CCD 2024-25 district list (how_found = nces_ccd_2425)
LANGUAGE_YEAR = "2025-26"  # school year the engine reads from the CDE files
ENGLISH = "English"
AI_MODEL = "claude-haiku (headless, subscription)"  # proposes language, kind and school year; code applies the rules (see docs/RIGOR.md)
AI_FIELD_ORDER = ("kind", "language", "schoolYear", "containsNotice")  # same order as AI_FIELDS in lib/schema/notice.ts

# Spoken (CDE) -> written. Same table as WRITTEN_LANGUAGE in lib/schema/common.ts (a test keeps the two equal).
# Keys are CDE's own labels from elsch25.txt / fepsch25.txt, plus short names the crawler may use. A label that is
# not listed is written under its own name. The whole map is listed in docs/SOURCES.md.
WRITTEN = {
    "Spanish; Castilian": "Spanish",
    "Mandarin": "Chinese", "Cantonese": "Chinese", "Mandarin (Putonghua)": "Chinese",
    "Mandarin Chinese (Putonghua, Guoyu)": "Chinese", "Yue Chinese (Cantonese)": "Chinese",
    "Chinese (Other Chinese languages)": "Chinese",
    "Chinese (Simplified)": "Chinese", "Chinese (Traditional)": "Chinese",
    "Filipino": "Tagalog", "Filipino (Pilipino or Tagalog)": "Tagalog", "Pilipino": "Tagalog", "Filipino; Pilipino": "Tagalog",
    "Panjabi; Punjabi": "Punjabi", "Persian (Farsi)": "Farsi", "Pushto; Pashto": "Pashto",
    "Khmer, Central Khmer": "Khmer", "Hmong; Mong": "Hmong", "Haitian; Haitian Creole": "Haitian Creole",
    "Otomian languages (Mixteco)": "Mixteco",
}


def written(language):
    return WRITTEN.get(language.strip(), language.strip())


def read_jsonl(path):
    with Path(path).open(encoding="utf-8") as handle:
        return [json.loads(line) for line in handle if line.strip()]


def file_year(path):
    return date.fromtimestamp(Path(path).stat().st_mtime).isoformat()


def cds14(district_code):
    return str(district_code).strip().zfill(7) + "0000000"


def load_districts(path):
    """Crawled districts only (a district that was not crawled has no verdict to publish)."""
    out = {}
    with Path(path).open(encoding="utf-8", newline="") as handle:
        for row in csv.DictReader(handle):
            if row["crawled"] != "yes" or not row["enrollment"].isdigit():
                continue
            out[cds14(row["cds"])] = {
                "name": row["name"], "county": row["county"] or "Unknown", "enrollment": int(row["enrollment"]),
                "site_url": row["site_url"], "site_verified": row["site_verified"] == "yes",
            }
    return out


def crawl_source(crawl_dir):
    """The honor-robots export if it exists (planner rule), else the plain crawl folder."""
    honored = Path(crawl_dir) / "out-honor"
    return honored if (honored / "notices.jsonl").is_file() else Path(crawl_dir)


def load_notices(source_dir):
    """Rows whose robots.txt said no keep their link evidence but never carry PDF checks."""
    rows = read_jsonl(Path(source_dir) / "notices.jsonl")
    # Notices the handbook and school-site search found (pipeline/handbook/apply.py). Optional; same row shape as the crawler's.
    handbook = Path(source_dir) / "notices.handbook.jsonl"
    if handbook.is_file():
        have = {r["id"] for r in rows}
        rows = rows + [r for r in read_jsonl(handbook) if r["id"] not in have]
    extra = Path(source_dir) / "notices.extra.jsonl"
    extras = {x["id"]: x for x in read_jsonl(extra)} if extra.is_file() else {}
    nulled = 0
    for row in rows:
        row["_extra"] = extras.get(row["id"], {})
        if row["_extra"].get("robotsOverride"):
            row["_skipped"] = True
            if row.get("pdf") is not None:
                row["pdf"] = None
                nulled += 1
    return rows, str(Path(source_dir) / "notices.jsonl"), nulled


def safe_url(url):
    """Percent-encode raw whitespace in a file link (55 crawled links held spaces). Everything else is left as found."""
    return re.sub(r"\s", lambda m: "%%%02X" % ord(m.group()), url)


def clean_notice(row):
    extra = row.get("_extra", {})
    pdf = row.get("pdf") if row["format"] == "pdf" else None
    if pdf:
        pdf = {k: pdf[k] for k in ("tagged", "hasText", "langSet", "titleSet", "pages") if k in pdf}
        if not pdf.get("pages"):
            pdf = None
        elif row["pdf"].get("verapdf"):
            v = row["pdf"]["verapdf"]
            pdf["verapdf"] = {"profile": v["profile"], "passed": v["passed"], "failedRules": v["failedRules"]}
    return {
        "id": row["id"], "districtCds": row["districtCds"], "kind": row["kind"],
        "languageClaimed": row.get("languageClaimed") or None,
        "languageDetected": row.get("languageDetected") or None,
        "schoolYear": row.get("schoolYear") or None, "url": safe_url(row["url"]), "format": row["format"],
        "foundVia": row["foundVia"], "checkedAt": row["checkedAt"], "pdf": pdf,
        **({"checkSkipped": "robots"} if row.get("_skipped") else {}),
        **({"readability": row["readability"]} if row.get("readability") and not row.get("_skipped") and pdf else {}),
        **({"containsNotice": extra["containsNotice"]} if isinstance(extra.get("containsNotice"), bool) else {}),
        **({"aiUsed": {"model": AI_MODEL, "fields": ai_fields(extra)}} if extra.get("aiUsed") else {}),
    }


def ai_fields(extra):
    """Fields an AI label stands behind on this notice. The AI is always asked for the language (code checks it against the
    text); kind or school year are listed only when the AI's answer changed them (export.py's aiFields)."""
    changed = set(extra.get("aiFields") or [])
    return [f for f in AI_FIELD_ORDER if f == "language" or f in changed]


def code_only_notices(notices, raw_notices):
    """The same notices as code alone would have published them (no AI label): the fields the AI changed go back to code's
    value, and a document only the AI called a notice drops out. Used to find answers that rely on an AI label."""
    extra = {r["id"]: r.get("_extra", {}) for r in raw_notices}
    out = []
    for n in notices:
        e = extra.get(n["id"], {})
        if not e.get("aiFields"):
            out.append(n)
        elif e.get("codeOnly"):
            out.append({**n, **e["codeOnly"]})
    return out


SPOTLIGHT_CDS = "30736500000000"  # Irvine Unified, the district the demo video opens on


def notice_language(n):
    return n["languageDetected"] or n["languageClaimed"]


def counts_as_annual(n):
    """Mirror of countsAsAnnualNotice() in lib/schema/notice.ts."""
    if n.get("checkSkipped"):
        return False  # never opened (robots.txt), so it never counts
    kind_ok = n["kind"] == "annual-parent-rights" or (n["kind"] == "handbook" and n.get("containsNotice") is not False)
    return kind_ok and n["schoolYear"] in CURRENT_YEARS


def merge_pairs(pairs):
    """One row per (school, written language). Two CDE labels with one written language (Mandarin + Cantonese at the
    same school) add up; each one was already at 15% on its own, so the sum is too. Pairs with a hidden count are dropped."""
    merged = {}
    for p in pairs:
        if p["count_unknown"]:
            continue
        key = (p["cds_code"], written(p["language"]))
        row = merged.get(key)
        if row is None:
            merged[key] = {**p, "language": key[1], "el": int(p["el"]), "fep": int(p["fep"])}
        else:
            row["el"] += int(p["el"])
            row["fep"] += int(p["fep"])
    for row in merged.values():
        row["percent"] = f"{100 * (row['el'] + row['fep']) / row['enrollment']:.4f}"
    return [merged[k] for k in sorted(merged)]


# A handbook link that names another audience or program is not the parents' annual notice (checked on the link text only).
NOT_PARENT_HANDBOOK = re.compile(r"\b(elp|english learners?|athlet\w*|sports?|volunteers?|employees?|staff|teachers?|substitutes?|coach(es)?|principals?|"
                                 r"counselors?|transportation|bus|cafeteria|nutrition|preschool|student[- ]teacher|"
                                 r"programs?|extended|special education|immersion|registration|enrichment|edep)\b", re.I)
# Full language names a link may use. The crawler's claimed language also fires on short codes ("sp", "es", "cn");
# link-only needs the real name written out in the link text or the file name.
LINK_LANGUAGE_NAMES = {
    "Spanish": r"spanish|espa[nñ]ol", "Chinese": r"chinese|mandarin|cantonese|中文|简体|繁體|繁体", "Vietnamese": r"vietnamese|ti[eế]ng vi[eệ]t",
    "Korean": r"korean|한국", "Tagalog": r"tagalog|filipino|pilipino", "Hmong": r"hmong|hmoob", "Punjabi": r"punjabi|panjabi",
    "Armenian": r"armenian", "Arabic": r"arabic", "Russian": r"russian", "Farsi": r"farsi|persian", "Japanese": r"japanese",
    "Khmer": r"khmer|cambodian", "Hindi": r"hindi", "Urdu": r"urdu", "Portuguese": r"portuguese", "Mixteco": r"mixteco|mixtec",
    "Somali": r"somali", "Pashto": r"pashto", "Amharic": r"amharic", "Thai": r"\bthai\b", "Lao": r"\blao\b",
}
SCHOOL_YEAR_IN_LINK = re.compile(r"(?<![\d.])(?:20)?(\d{2})\s*[-–—/_]\s*(?:20)?(\d{2})(?!\d)")
LINK_KINDS = ("annual-parent-rights", "handbook")  # a uniform-complaint link never stands for the annual notice


def link_names(language, year, text, url):
    """True when the link text or the file name spells out the language and the school year (e.g. "Spanish ... 2026-27")."""
    name = Path(unquote(url.split("?")[0])).name
    blob = f"{text} {name}"
    pattern = LINK_LANGUAGE_NAMES.get(written(language), re.escape(written(language)))
    years = {f"20{a}-{b}" for a, b in SCHOOL_YEAR_IN_LINK.findall(blob) if int(b) == (int(a) + 1) % 100}
    return bool(re.search(pattern, blob, re.I)) and year in years


def link_only_ok(n, link):
    """A file I did not read can still count as "Found (link only)" when the link on the district's own page names the
    language AND a current school year (the crawler takes both from the link text, the file name or the URL).
    Only for a file skipped for robots.txt, or a web page whose year came from the link. Never for an opened file."""
    if not link or not link.get("text") or not link.get("page"):
        return False  # no link text or page on record: nothing to stand on
    if n["kind"] not in LINK_KINDS or n["foundVia"] != "district-page" or n["schoolYear"] not in CURRENT_YEARS:
        return False
    if n["kind"] == "handbook" and NOT_PARENT_HANDBOOK.search(link["text"]):
        return False
    if not n["languageClaimed"] or n["languageDetected"]:
        return False  # no language in the link, or the file itself was read (then the opened rules decide)
    if not link_names(n["languageClaimed"], n["schoolYear"], link["text"], n["url"]):
        return False  # the crawler's guess came from a short code; the link does not spell it out
    if n.get("checkSkipped"):
        return True  # never opened; its containsNotice flag is only a default
    return n["format"] == "html" and link.get("yearSource") == "link-text" and n.get("containsNotice") is not False


def link_text(link, limit=110):
    text = " ".join(link["text"].split())
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


# --- "Not found online" gate (Dec 17) ---------------------------------------------------------------------------------
# "Not found online" is the claim most likely to hurt a district, so it needs more than "no match in the files I read".
# It is said only when the crawler read the district's site completely and nothing that could be a copy in this language was
# left unread. Otherwise the verdict is "Can't tell", with the reason. The crawler writes health.json (one entry per district).
ARABIC_SCRIPT = ("Arabic", "Farsi", "Urdu", "Pashto")  # the language detector mixes these up, so a mix-up is never a verdict


def load_health(source_dir):
    """health.json from the crawl export: {7-digit cds: crawl completeness}. None when the source has none (older exports and
    test fixtures); then no gate is applied, and the manifest says so."""
    path = Path(source_dir) / "health.json"
    if not path.is_file():
        return None
    health = {cds14(k): v for k, v in json.loads(path.read_text(encoding="utf-8")).items()}
    # Files the handbook and school-site search could not open (pipeline/handbook/apply.py). Optional.
    extra = Path(source_dir) / "health.handbook.json"
    if extra.is_file():
        for k, v in json.loads(extra.read_text(encoding="utf-8")).items():
            if cds14(k) in health:
                health[cds14(k)] = {**health[cds14(k)], "unopened": [*health[cds14(k)].get("unopened", []), *v["unopened"]]}
    return health


def _a(word):
    """"a Spanish" / "an Arabic"."""
    return ("an " if word[:1].upper() in "AEIOU" else "a ") + word


def could_hold(language, text, languages, years):
    """Could a file with this link text / language labels / school years be the current copy in `language`?"""
    if NOT_PARENT_HANDBOOK.search(text or "") or re.search(r"uniform complaint|williams|\bUCP\b", text or "", re.I):
        return False
    if years and not any(y in CURRENT_YEARS for y in years):
        return False  # labeled with an older year only
    names = [written(language)] + (["Español", "Espanol"] if written(language) == "Spanish" else [])
    if any(re.search(rf"\b{re.escape(w)}\b", text or "", re.I) for w in names):
        return True  # the link words name this language ("... (ENGLISH & Spanish)"), whatever single language the file was labeled with
    if languages and written(language) not in {written(x) for x in languages}:
        return False  # labeled with a different language
    return True


def notfound_blocker(language, notices, links, health):
    """None when "Not found online" may stand; else a short plain reason why the verdict has to be "Can't tell"."""
    if health is None:
        return None
    if not health.get("recorded"):
        return "I have no record of how completely the crawler read this district's site, so it cannot say about this one."
    if health.get("site_unreadable"):
        return "The district's home page could not be opened by my crawler, so it cannot say about this one."
    if health.get("hit_cap"):
        return "My crawler stopped at its page limit before it finished reading this district's site, so it cannot say about this one."
    if health.get("unread_notice_pages") or health.get("dropped_at_depth") or health.get("failed_notice_pages"):
        return "A page about notices or translations was seen but could not be opened, so it cannot say about this one."
    if health.get("thin_notice_pages"):
        return "A notice page had almost no text I could read, so it cannot say about this one."
    for u in health.get("unopened", []):
        if could_hold(language, u["linkText"], u["languages"], u["years"]):
            return f"A file that may be {_a(written(language))} copy could not be opened, so it cannot say about this one."
    for n in notices:
        if n.get("checkSkipped") and n["kind"] in LINK_KINDS and could_hold(language, (links.get(n["id"]) or {}).get("text"), [n["languageClaimed"]] if n["languageClaimed"] else [], [n["schoolYear"]] if n["schoolYear"] else []):
            return (f"A file that may be {_a(written(language))} copy is blocked by the district's robots.txt, so I did not open it "
                    "and it cannot say about this one.")
    if written(language) in ARABIC_SCRIPT and any(written(notice_language(n) or "") in ARABIC_SCRIPT for n in notices if n["kind"] in LINK_KINDS):
        return "A notice in Arabic, Farsi or Urdu was found, and my reader mixes those three up, so it cannot say about this one."
    return None


FOUND_WHERE_ORDER = ("district page", "handbook", "school site")


def found_where(kept):
    """Where a Found answer was found. The district's own notice page wins, then a handbook, then a school's own site."""
    def place(n):
        if n.get("foundVia") == "school-page":
            return "school site"
        return "handbook" if n.get("kind") == "handbook" else "district page"
    return min((place(n) for n in kept), key=FOUND_WHERE_ORDER.index)


def make_finding(cds, language, district, notices, links=None, health=None):
    links = links or {}
    current_annual = [n for n in notices if counts_as_annual(n)]
    # An opened file counts by the language I detected in it. A link alone is handled below (link-only, its own status).
    match = [n for n in current_annual if n["languageDetected"] and written(n["languageDetected"]) == written(language)]
    if match:
        keep = sorted(match, key=lambda n: (n["schoolYear"] != CURRENT_YEARS[0], n["id"]))[:3]
        return {"districtCds": cds, "language": language, "verdict": "Found", "evidenceBasis": "opened",
                "foundWhere": found_where(match),
                "reason": f"A {written(language)} copy of the annual parent rights notice is posted.",
                "evidence": [{"kind": "notice", "noticeId": n["id"], "url": n["url"],
                              "text": f"{written(language)} notice, school year {n['schoolYear']}"} for n in keep]}
    via_link = [n for n in notices if link_only_ok(n, links.get(n["id"])) and written(n["languageClaimed"]) == written(language)]
    if via_link:
        keep = sorted(via_link, key=lambda n: (n["schoolYear"] != CURRENT_YEARS[0], n["id"]))[:3]
        return {"districtCds": cds, "language": language, "verdict": "Found", "evidenceBasis": "link-only",
                "foundWhere": found_where(via_link),
                "reason": (f"A link on the district's own page names a {written(language)} copy for the current school year. "
                           "I did not open the file, so this rests on the link."),
                "evidence": [{"kind": "notice", "noticeId": n["id"], "url": n["url"],
                              "text": f"Link on the district's page: \"{link_text(links[n['id']])}\" (school year {n['schoolYear']}; file not opened)"}
                             for n in keep]}
    older = [n for n in notices if n["kind"] == "annual-parent-rights" and notice_language(n)
             and written(notice_language(n)) == written(language)]
    unlabeled = [n for n in current_annual if not n["languageDetected"]]
    has_english = any(notice_language(n) == ENGLISH for n in current_annual)
    if older or unlabeled or not has_english or not district["site_verified"]:
        why = ("A copy in this language was found, but not for the current school year or not clearly labeled." if older else
               "A current notice was found whose language could not be read, so it cannot say about this one." if unlabeled else
               "My crawler did not find a current notice in any language, so it cannot say about this one.")
        return {"districtCds": cds, "language": language, "verdict": "Can't tell", "reason": why,
                "evidence": [{"kind": "note", "text": why}]}
    blocker = notfound_blocker(language, notices, links, health)
    if blocker:
        return {"districtCds": cds, "language": language, "verdict": "Can't tell", "reason": blocker,
                "evidence": [{"kind": "note", "text": blocker}]}
    return {"districtCds": cds, "language": language, "verdict": "Not found online",
            "reason": f"A current English notice was found on the district site, but none in {written(language)}.",
            "evidence": [{"kind": "page-checked", "url": district["site_url"],
                          "text": "District website checked by the crawler."}]}


def load_rules(crawl_dir):
    """Most common failed PDF/UA rules among the annual notices (pipeline/publish/vera_rules.py). None if not run."""
    cache = Path(crawl_dir).parent / "vera_rules.json"
    if not cache.is_file():
        return None
    # collect() runs veraPDF on any file the cache has not seen yet, so a re-crawl cannot leave the rules list on an old set.
    files, rules_cache = vera_rules.collect(crawl_dir, cache)
    result = vera_rules.top_rules(files, rules_cache)
    if result["tested"] != len(files):
        raise RuntimeError(f"vera_rules: {len(files)} PDFs opened but only {result['tested']} have rule results")
    return result


def link_facts(raw_notices):
    """What the district's page said about each link (text, page, where the year came from). Used only for link-only evidence."""
    return {r["id"]: {"text": r["_extra"].get("linkText") or "", "page": r["_extra"].get("pageUrl") or "",
                      "yearSource": r["_extra"].get("yearSource")} for r in raw_notices}


def build(crawl_dir, raw_dir, out_dir, now=None):
    crawl_dir, raw_dir, out_dir = Path(crawl_dir), Path(raw_dir), Path(out_dir)
    crawl_dir = crawl_source(crawl_dir)
    districts = load_districts(crawl_dir / "districts.csv")
    raw_notices, notices_file, nulled = load_notices(crawl_dir)
    notices = [clean_notice(r) for r in raw_notices if r["districtCds"] in districts]
    feature_file = crawl_dir.parent / "pdf_features.json"  # made by pipeline/publish/pdf_features.py; optional
    if feature_file.is_file():
        pdf_features.attach_features(notices, json.loads(feature_file.read_text(encoding="utf-8")))
    links = link_facts(raw_notices)
    health = load_health(crawl_dir)
    by_district = defaultdict(list)
    for n in notices:
        by_district[n["districtCds"]].append(n)

    enroll, el, fep = (raw_dir / f for f in ("cdenroll2526.txt", "elsch25.txt", "fepsch25.txt"))
    full = all(p.is_file() for p in (enroll, el, fep))
    schools, needs, findings, sources = [], [], [], []
    dist_file = crawl_dir / "districts.csv"
    sources.append({"name": "NCES district list + crawl districts table", "file": f"{dist_file.name} ({file_year(dist_file)})", "year": DISTRICT_YEAR})
    sources.append({"name": "Fair Notice crawl: notices", "file": f"{Path(notices_file).parent.name}/{Path(notices_file).name} ({file_year(notices_file)})", "year": CURRENT_YEARS[1]})
    skipped_unknown = 0
    engine_totals = None
    rules = load_rules(crawl_dir)
    if full:
        school_info = engine.school_enrollment(enroll)
        pairs = engine.compute_school_pairs(school_info, engine.language_counts(el, "TOTAL_EL"),
                                            engine.language_counts(fep, "TOTAL"))
        skipped_unknown = sum(1 for p in pairs if p["count_unknown"])
        school_codes, uncrawled = set(), []
        for p in merge_pairs(pairs):
            d = cds14(p["cds_code"][:7])
            if d not in districts:
                uncrawled.append(p)
                continue
            if p["cds_code"] not in school_codes:
                school_codes.add(p["cds_code"])
                schools.append({"cds": p["cds_code"], "districtCds": d, "name": p["school"], "enrollment": p["enrollment"],
                                "source": {"file": "cdenroll2526.txt", "year": LANGUAGE_YEAR}})
            needs.append({"level": "school", "cds": p["cds_code"], "districtCds": d, "language": p["language"],
                          "el": p["el"], "fep": p["fep"], "enrollment": p["enrollment"],
                          "percent": round(float(p["percent"]), 2), "meetsThreshold": True,
                          "source": {"file": "elsch25.txt + fepsch25.txt", "year": LANGUAGE_YEAR}})
        by_district_code = defaultdict(list)
        for n in code_only_notices(notices, raw_notices):
            by_district_code[n["districtCds"]].append(n)
        for cds, language in sorted({(n["districtCds"], n["language"]) for n in needs}):
            h = None if health is None else health.get(cds, {})
            f = make_finding(cds, language, districts[cds], by_district[cds], links, h)
            # The answer relies on an AI label when code alone (no AI labels) would give a different verdict.
            f["aiDependent"] = make_finding(cds, language, districts[cds], by_district_code[cds], links, h)["verdict"] != f["verdict"]
            findings.append(f)
        engine_totals = {"schoolPairsStatewide": len(merge_pairs(pairs)),
                         "districtsStatewide": len({cds14(p["cds_code"][:7]) for p in pairs}),
                         "schoolPairsInUncrawledDistricts": len(uncrawled),
                         "districtsNotCrawled": len({cds14(p["cds_code"][:7]) for p in uncrawled})}
        for name, f in (("CDE enrollment (Census Day)", enroll), ("CDE English learners by school", el), ("CDE FEP students by school", fep)):
            sources.append({"name": name, "file": f"{f.name} ({file_year(f)})", "year": LANGUAGE_YEAR})
    dist_rows = [{"cds": c, "name": d["name"], "county": d["county"], "enrollment": d["enrollment"],
                  "source": {"file": "NCES CCD district list via crawl districts.csv", "year": DISTRICT_YEAR}}
                 for c, d in sorted(districts.items())]

    now = now or datetime.now().astimezone().isoformat(timespec="seconds")
    stamps = sorted(n["checkedAt"] for n in notices) or [now]
    detail = summarize(districts, notices, findings, needs, full, sources, nulled, skipped_unknown, engine_totals, rules)
    flat = flatten(detail)
    manifest = {
        "version": 1, "set": "live", "madeUp": False, "publishedAt": now,
        "languageDataYear": LANGUAGE_YEAR if full else None,
        "checkedFrom": stamps[0], "checkedTo": stamps[-1], "sources": sources,
        "mode": "FULL" if full else "ACCESS-ONLY",
        "languageData": "full" if full else "pending",
        "ai": {"model": AI_MODEL, "labeled": sum(1 for n in notices if n.get("aiUsed")),
               "note": ("It suggests each document's language, which code checks against the text. Where code could not tell, "
                        "its answer on the kind of document or the school year is used. Code applies the same rules to every pair, "
                        f"but {flat.get('aiDependent', 0)} of {flat.get('pairsRequired', 0)} answers would come out differently "
                        "without an AI label, and each of those is marked. A second, separate AI reader re-checked a random sample of the "
                        "labels; no trained person has checked them yet.")},
        "summary": flat,
        "summarySources": detail,
    }
    if not full:
        manifest["note"] = "The CDE language files are not downloaded yet, so no language needs or findings are published."
    files = {"manifest": manifest, "districts": dist_rows, "schools": schools, "language-needs": needs,
             "notices": notices, "findings": findings, **({"pdfua-rules": rules} if rules else {})}
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, body in files.items():
        (out_dir / f"{name}.json").write_text(json.dumps(body, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return manifest


def flatten(detail):
    """Manifest summary must be name -> number (lib/schema). Nested counts become 'name.key'; nulls are left out."""
    flat = {}
    for key, item in detail.items():
        value = item["value"]
        if isinstance(value, dict):
            for lang, counts in value.items():
                for verdict, n in counts.items():
                    flat[f"{key}.{lang}.{verdict}"] = n
        elif value is not None:
            flat[key] = value
    return flat


def three_checks(pdf):
    """The three plain checks: tags for reading order, a title, and a language set. Same rule as plainChecksPassed() in lib/schema."""
    return bool(pdf.get("tagged")) and bool(pdf.get("titleSet")) and bool(pdf.get("langSet"))


def plain_check_counts(rpdfs, source):
    """Three plain checks a parent can follow (expert advice, Dec 17): tags for reading order, a title, a language set."""
    return {
        "heroPdfsTitled": {"value": sum(bool(p.get("titleSet")) for p in rpdfs), "source": source},
        "heroPdfsLangSet": {"value": sum(bool(p.get("langSet")) for p in rpdfs), "source": source},
        "heroPdfsThreeChecks": {"value": sum(1 for p in rpdfs if three_checks(p)), "source": source},
    }


def pct(a, b):
    return round(100 * a / b, 1) if b else None


def summarize(districts, notices, findings, needs, full, sources, nulled, skipped_unknown, engine_totals, rules):
    src = {s["name"]: s["file"] for s in sources}
    crawl, notes = src["NCES district list + crawl districts table"], src["Fair Notice crawl: notices"]
    pdfs = [n["pdf"] for n in notices if n["pdf"]]
    # Hero facts: exactly what lib/data/facts.ts accessFacts() shows (annual parent rights notices only).
    rights = [n for n in notices if n["kind"] == "annual-parent-rights"]
    rpdfs = [n["pdf"] for n in rights if n["pdf"]]
    rtested = [p for p in rpdfs if p.get("verapdf")]
    current_districts = {n["districtCds"] for n in notices if counts_as_annual(n)}
    # The demo opens on one real district (named in docs/SCRIPT.md); its numbers are published so the script can cite them.
    spot = next((n for n in notices if n["districtCds"] == SPOTLIGHT_CDS and n["kind"] == "annual-parent-rights"
                 and n["pdf"] and n["schoolYear"] == CURRENT_YEARS[0]), None)
    s = {
        "districtsCrawled": {"value": len(districts), "source": crawl},
        "districtsWithCurrentNotice": {"value": len(current_districts), "source": notes},
        "pdfsChecked": {"value": len(pdfs), "source": notes},
        "pdfsTagged": {"value": sum(bool(p.get("tagged")) for p in pdfs), "source": notes},
        "pdfsTaggedPercent": {"value": pct(sum(bool(p.get("tagged")) for p in pdfs), len(pdfs)), "source": notes},
        "pdfUaPass": {"value": sum(1 for p in pdfs if p.get("verapdf", {}).get("passed")), "source": notes},
        "pdfUaChecked": {"value": sum(1 for p in pdfs if p.get("verapdf")), "source": notes},
        "pdfChecksDroppedForRobots": {"value": nulled, "source": notes},
        "heroPdfsChecked": {"value": len(rpdfs), "source": notes},
        "heroPdfsTagged": {"value": sum(bool(p.get("tagged")) for p in rpdfs), "source": notes},
        **plain_check_counts(rpdfs, notes),
        "heroPdfUaTested": {"value": len(rtested), "source": notes},
        "heroPdfUaPassed": {"value": sum(1 for p in rtested if p["verapdf"].get("passed")), "source": notes},
        "aiChangedKind": {"value": sum(1 for n in notices if "kind" in ((n.get("aiUsed") or {}).get("fields") or [])), "source": notes},
        "aiChangedSchoolYear": {"value": sum(1 for n in notices if "schoolYear" in ((n.get("aiUsed") or {}).get("fields") or [])), "source": notes},
        "heroSkippedRobots": {"value": sum(1 for n in rights if n.get("checkSkipped")), "source": notes},
        "documentsNotOpenedForRobots": {"value": sum(1 for n in notices if n.get("checkSkipped")), "source": notes},
    }
    # Reading level of the English annual notices that could be measured (Flesch-Kincaid grade, from the PDF's own text).
    grades = sorted(n["readability"]["fkGrade"] for n in rights if n.get("readability") and n["readability"].get("fkGrade") is not None
                    and notice_language(n) == ENGLISH)
    if grades:
        mid = len(grades) // 2
        s["readabilityEnglishMeasured"] = {"value": len(grades), "source": notes}
        s["readabilityMedianGrade"] = {"value": round(grades[mid] if len(grades) % 2 else (grades[mid - 1] + grades[mid]) / 2, 1), "source": notes}
        s["readabilityAbove8thGradePercent"] = {"value": pct(sum(1 for g in grades if g > 8), len(grades)), "source": notes}
    if rules and rules["rules"]:
        s["pdfUaRulesTested"] = {"value": rules["tested"], "source": "vera_rules.json (veraPDF rerun on the same files)"}
        for r in rules["rules"]:
            s[f"pdfUaTopRule{r['rank']}Pdfs"] = {"value": r["pdfsFailing"], "source": "vera_rules.json (veraPDF rerun on the same files)"}
    if spot:
        s["spotlightPages"] = {"value": spot["pdf"]["pages"], "source": notes}
        s["spotlightFailedRules"] = {"value": spot["pdf"]["verapdf"]["failedRules"], "source": notes}
    if full:
        verdicts = Counter(f["verdict"] for f in findings)
        by_lang = defaultdict(Counter)
        for f in findings:
            by_lang[written(f["language"])][f["verdict"]] += 1
        non_es = [f for f in findings if written(f["language"]) != "Spanish"]
        es = [f for f in findings if written(f["language"]) == "Spanish"]
        rate = lambda fs: pct(sum(1 for f in fs if f["verdict"] == "Found"), len(fs))  # noqa: E731
        cde = "elsch25.txt + fepsch25.txt + cdenroll2526.txt"
        s.update({
            "pairsRequired": {"value": len(findings), "source": cde},
            "found": {"value": verdicts["Found"], "source": notes},
            "foundOpened": {"value": sum(1 for f in findings if f.get("evidenceBasis") == "opened"), "source": notes},
            "foundLinkOnly": {"value": sum(1 for f in findings if f.get("evidenceBasis") == "link-only"), "source": notes},
            "notFoundOnline": {"value": verdicts["Not found online"], "source": notes},
            "cantTell": {"value": verdicts["Can't tell"], "source": notes},
            "aiDependent": {"value": sum(1 for f in findings if f.get("aiDependent")), "source": notes},
            "aiDependentFound": {"value": sum(1 for f in findings if f.get("aiDependent") and f["verdict"] == "Found"), "source": notes},
            "aiDependentNotFoundOnline": {"value": sum(1 for f in findings if f.get("aiDependent") and f["verdict"] == "Not found online"), "source": notes},
            "aiDependentCantTell": {"value": sum(1 for f in findings if f.get("aiDependent") and f["verdict"] == "Can't tell"), "source": notes},
            "byLanguage": {"value": {k: dict(v) for k, v in sorted(by_lang.items())}, "source": notes},
            "foundRateNonSpanishPercent": {"value": rate(non_es), "source": notes},
            "foundRateSpanishPercent": {"value": rate(es), "source": notes},
            "schoolLanguageRowsWithSuppressedCounts": {"value": skipped_unknown, "source": cde},
            "districtsOwingALanguage": {"value": len({f["districtCds"] for f in findings}), "source": cde},
            "schoolLanguagePairs": {"value": len(needs), "source": cde},
            "schoolsAt15Percent": {"value": len({n["cds"] for n in needs}), "source": cde},
            "spotlightChineseSchools": {"value": len({n["cds"] for n in needs if n["districtCds"] == SPOTLIGHT_CDS and n["language"] == "Chinese"}), "source": cde},
        })
        students = Counter()
        owed = {(f["districtCds"], f["language"]): f["verdict"] for f in findings}
        for n in needs:
            students[owed[(n["districtCds"], n["language"])]] += n["el"] + n["fep"]
        for label, key in (("Found", "studentsInFoundPairs"), ("Not found online", "studentsInNotFoundPairs"), ("Can't tell", "studentsInCantTellPairs")):
            s[key] = {"value": students[label], "source": cde}
        s["studentsInRequiredPairs"] = {"value": sum(students.values()), "source": cde}
        for key, value in (engine_totals or {}).items():
            s[key] = {"value": value, "source": cde}
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--crawl", default=str(DATA / "crawl"))
    ap.add_argument("--raw", default=str(DATA / "raw"))
    ap.add_argument("--out", default=str(ROOT / "public-data" / "live"))
    a = ap.parse_args()
    m = build(a.crawl, a.raw, a.out)
    print(f"{m['mode']}: {len(m['summary'])} summary numbers written to {a.out}")


if __name__ == "__main__":
    main()
