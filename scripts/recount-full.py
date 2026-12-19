"""Independent recount of every FULL-mode number in public-data/live/manifest.json.

Separate code path on purpose: it imports nothing from pipeline/ (no engine, no publish.py). It reads
  - the raw CDE files (elsch25.txt, fepsch25.txt, cdenroll2526.txt) with the csv module,
  - the site's written-language table straight out of lib/schema/common.ts,
  - the published notices.json / districts.json, the crawl's districts.csv, and the veraPDF per-rule cache,
and rebuilds the language needs, the verdict of every (district, language) pair and the totals.

Run:  python3 scripts/recount-full.py        (exit 0 = every number matches, 1 = something differs)
"""

import csv
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
LIVE = ROOT / "public-data" / "live"
DATA = Path.home() / "Hackathons" / "_data" / "fairnotice"
YEARS = ("2026-27", "2025-26")
NOT_A_LANGUAGE = {"", "english", "total", "all languages", "other", "all other", "unknown", "all other languages",
                  "other non-english languages", "uncoded languages (other non-english languages)", "undetermined",
                  "multiple languages"}


def site_map():
    ts = (ROOT / "lib" / "schema" / "common.ts").read_text(encoding="utf-8")
    body = ts[ts.index("const WRITTEN_LANGUAGE"):]
    body = body[:body.index("};")]
    return {(a or b): c for a, b, c in re.findall(r'^\s*(?:"([^"]+)"|([A-Za-z]+)):\s*"([^"]+)",', body, flags=re.M)}


# Link-only rule, written again here on purpose (not imported): the link text or file name spells out the language
# and a current school year; the file was not opened (robots) or is a web page whose year came from the link.
SPELLED_OUT = {"Spanish": "spanish|espa[nñ]ol", "Chinese": "chinese|mandarin|cantonese|中文|简体|繁體|繁体", "Vietnamese": "vietnamese|ti[eế]ng vi[eệ]t",
               "Korean": "korean|한국", "Tagalog": "tagalog|filipino|pilipino", "Hmong": "hmong|hmoob", "Punjabi": "punjabi|panjabi",
               "Armenian": "armenian", "Arabic": "arabic", "Russian": "russian", "Farsi": "farsi|persian", "Japanese": "japanese",
               "Khmer": "khmer|cambodian", "Hindi": "hindi", "Urdu": "urdu", "Portuguese": "portuguese", "Mixteco": "mixteco|mixtec",
               "Somali": "somali", "Pashto": "pashto", "Amharic": "amharic", "Thai": r"\bthai\b", "Lao": r"\blao\b"}
OTHER_AUDIENCE = re.compile(r"\b(elp|english learners?|athlet\w*|sports?|volunteers?|employees?|staff|teachers?|substitutes?|coach(es)?|principals?|"
                            r"counselors?|transportation|bus|cafeteria|nutrition|preschool|student[- ]teacher|"
                                 r"programs?|extended|special education|immersion|registration|enrichment|edep)\b", re.I)


def link_years(blob):
    return {f"20{a}-{b}" for a, b in re.findall(r"(?<![\d.])(?:20)?(\d{2})\s*[-–—/_]\s*(?:20)?(\d{2})(?!\d)", blob) if int(b) == (int(a) + 1) % 100}


def tsv(path):
    raw = Path(path).read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp1252")
    return csv.DictReader(text.splitlines(), delimiter="\t")


def median(values):
    values = sorted(values)
    mid = len(values) // 2
    return values[mid] if len(values) % 2 else (values[mid - 1] + values[mid]) / 2


def percent(a, b):
    return round(100 * a / b, 1)


def load_health():
    """health.json from the crawl export: {7-digit cds: how completely the crawler read the site}. None if the export has none."""
    path = DATA / "crawl" / "out-honor" / "health.json"
    health = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else None
    # Files the handbook and school-site search could not open (health.handbook.json, same folder). Optional.
    extra = path.parent / "health.handbook.json"
    if health is not None and extra.is_file():
        for k, v in json.loads(extra.read_text(encoding="utf-8")).items():
            if k in health:
                health[k] = {**health[k], "unopened": [*health[k].get("unopened", []), *v["unopened"]]}
    return health


def recount():
    written = site_map()
    w = lambda label: written.get(label.strip(), label.strip())  # noqa: E731
    raw = DATA / "raw"
    enrollment = {}
    for r in tsv(raw / "cdenroll2526.txt"):
        code = r["CountyCode"] + r["DistrictCode"] + r["SchoolCode"]
        if r["SchoolCode"] in ("0000000", "0000001"):  # CDE rows for a whole district / a non-school entity, not a school
            continue
        if r["AcademicYear"] == "2025-26" and r["AggregateLevel"] == "S" and r["ReportingCategory"] == "TA" and r["TOTAL_ENR"].isdigit() and int(r["TOTAL_ENR"]) > 0:
            enrollment[code] = int(r["TOTAL_ENR"])
    counts = defaultdict(lambda: [0, 0, ""])  # (cds, lc) -> el, fep, label
    for name, field, slot in (("elsch25.txt", "TOTAL_EL", 0), ("fepsch25.txt", "TOTAL", 1)):
        for r in tsv(raw / name):
            if r["LANGUAGE"].strip().casefold() in NOT_A_LANGUAGE or not r["LC"].strip():
                continue
            cell = counts[(r["CDS"], r["LC"].strip())]
            cell[slot] += int(r[field])
            cell[2] = cell[2] or r["LANGUAGE"].strip()
    school_lang = defaultdict(lambda: [0, 0])  # (cds, written) -> el, fep   (only rows at 15%)
    pairs_cde = 0
    districts_cde = set()
    for (cds, _lc), (el, fep, label) in counts.items():
        enr = enrollment.get(cds)
        if enr and (el + fep) * 100 >= enr * 15:
            pairs_cde += 1
            districts_cde.add(cds[:7])
            school_lang[(cds, w(label))][0] += el
            school_lang[(cds, w(label))][1] += fep
    crawled = {d["cds"] for d in json.loads((LIVE / "districts.json").read_text())}
    verified = {}
    crawl_dir = DATA / "crawl" / "out-honor"
    for r in csv.DictReader((crawl_dir / "districts.csv").open(encoding="utf-8", newline="")):
        verified[r["cds"].zfill(7) + "0000000"] = r["site_verified"] == "yes"
    notices = json.loads((LIVE / "notices.json").read_text())

    owed = defaultdict(lambda: [0, 0])  # (district, language) -> el, fep
    schools, uncrawled_pairs, uncrawled_districts = set(), 0, set()
    for (cds, lang), (el, fep) in school_lang.items():
        district = cds[:7] + "0000000"
        if district not in crawled:
            uncrawled_pairs += 1
            uncrawled_districts.add(district)
            continue
        schools.add(cds)
        owed[(district, lang)][0] += el
        owed[(district, lang)][1] += fep

    by_district = defaultdict(list)
    for n in notices:
        by_district[n["districtCds"]].append(n)
    lang_of = lambda n: n["languageDetected"] or n["languageClaimed"]  # noqa: E731
    extras = {}
    for line in (DATA / "crawl" / "out-honor" / "notices.extra.jsonl").read_text(encoding="utf-8").splitlines():
        if line.strip():
            x = json.loads(line)
            extras[x["id"]] = x

    def link_only(n, lang):
        x = extras.get(n["id"], {})
        text = (x.get("linkText") or "").strip()
        if n["kind"] not in ("annual-parent-rights", "handbook") or n["foundVia"] != "district-page" or not text or not x.get("pageUrl"):
            return False
        if n["schoolYear"] not in YEARS or not n["languageClaimed"] or n["languageDetected"] or w(n["languageClaimed"]) != lang:
            return False
        if n["kind"] == "handbook" and OTHER_AUDIENCE.search(text):
            return False
        blob = f"{text} {Path(unquote(n['url'].split('?')[0])).name}"
        if not re.search(SPELLED_OUT.get(lang, re.escape(lang)), blob, re.I) or n["schoolYear"] not in link_years(blob):
            return False
        if n.get("checkSkipped"):
            return True
        return n["format"] == "html" and x.get("yearSource") == "link-text" and n.get("containsNotice") is not False

    health = load_health()

    def could_hold(lang, text, labels, years):
        """Could a file with this link text, language labels and school years be the current copy in `lang`?"""
        if OTHER_AUDIENCE.search(text or "") or re.search(r"uniform complaint|williams|\bUCP\b", text or "", re.I):
            return False
        if years and not any(y in YEARS for y in years):
            return False
        if any(re.search(rf"\b{re.escape(x)}\b", text or "", re.I) for x in [lang] + (["Español", "Espanol"] if lang == "Spanish" else [])):
            return True  # the link words name this language ("... (ENGLISH & Spanish)"), whatever single language the file was labeled with
        return not labels or lang in {w(x) for x in labels}

    def notfound_blocked(district, lang, notes):
        """True when the crawler did not read the district's site completely enough to say "Not found online" (Dec 17 gate)."""
        if health is None:
            return False
        h = health.get(district[:7])
        if not h or not h.get("recorded"):
            return True
        if h.get("site_unreadable") or h.get("hit_cap") or h.get("unread_notice_pages") or h.get("dropped_at_depth") or h.get("failed_notice_pages") or h.get("thin_notice_pages"):
            return True
        if any(could_hold(lang, u.get("linkText"), u.get("languages"), u.get("years")) for u in h.get("unopened", [])):
            return True
        for n in notes:
            if n.get("checkSkipped") and n["kind"] in ("annual-parent-rights", "handbook"):
                label = [n["languageClaimed"]] if n["languageClaimed"] else []
                if could_hold(lang, (extras.get(n["id"], {}).get("linkText") or ""), label, [n["schoolYear"]] if n["schoolYear"] else []):
                    return True
        arabic = ("Arabic", "Farsi", "Urdu", "Pashto")
        return lang in arabic and any(w(lang_of(n) or "") in arabic for n in notes if n["kind"] in ("annual-parent-rights", "handbook"))

    def verdict(district, lang, pool=None):
        notes = (pool or by_district)[district]
        current = [n for n in notes if not n.get("checkSkipped") and n["schoolYear"] in YEARS
                   and (n["kind"] == "annual-parent-rights" or (n["kind"] == "handbook" and n.get("containsNotice") is not False))]
        if any(n["languageDetected"] and w(n["languageDetected"]) == lang for n in current):
            return "Found (opened)"
        if any(link_only(n, lang) for n in notes):
            return "Found (link only)"
        older = any(n["kind"] == "annual-parent-rights" and lang_of(n) and w(lang_of(n)) == lang for n in notes)
        unreadable = any(not n["languageDetected"] for n in current)
        english = any(lang_of(n) == "English" for n in current)
        if older or unreadable or not english or not verified.get(district):
            return "Can't tell"
        if notfound_blocked(district, lang, notes):
            return "Can't tell"
        return "Not found online"

    detailed = {key: verdict(*key) for key in owed}
    # Same rule with no AI labels: the crawl's extras say which fields the AI changed (aiFields) and what code alone said
    # (codeOnly; null = code alone would not list it as a notice). A pair "relies on AI" when the verdict differs.
    code_only = defaultdict(list)
    for n in notices:
        x = extras.get(n["id"], {})
        if not x.get("aiFields"):
            code_only[n["districtCds"]].append(n)
        elif x.get("codeOnly"):
            code_only[n["districtCds"]].append({**n, **x["codeOnly"]})
    plain = lambda v: "Found" if v.startswith("Found") else v  # noqa: E731
    ai_dep = {key: plain(verdict(*key, code_only)) != plain(v) for key, v in detailed.items()}
    verdicts = {key: ("Found" if v.startswith("Found") else v) for key, v in detailed.items()}
    totals = Counter(verdicts.values())
    expected = {"pairsRequired": len(verdicts), "found": totals["Found"],
                "foundOpened": sum(v == "Found (opened)" for v in detailed.values()),
                "foundLinkOnly": sum(v == "Found (link only)" for v in detailed.values()), "notFoundOnline": totals["Not found online"],
                "cantTell": totals["Can't tell"], "schoolLanguagePairs": len(school_lang) - uncrawled_pairs,
                "schoolsAt15Percent": len(schools), "districtsOwingALanguage": len({d for d, _ in verdicts}),
                "schoolPairsStatewide": len(school_lang), "districtsStatewide": len(districts_cde),
                "schoolPairsInUncrawledDistricts": uncrawled_pairs, "districtsNotCrawled": len(uncrawled_districts)}
    for label, key in (("Found", "studentsInFoundPairs"), ("Not found online", "studentsInNotFoundPairs"), ("Can't tell", "studentsInCantTellPairs")):
        expected[key] = sum(el + fep for k, (el, fep) in owed.items() if verdicts[k] == label)
    expected["aiDependent"] = sum(ai_dep.values())
    for label, key in (("Found", "aiDependentFound"), ("Not found online", "aiDependentNotFoundOnline"), ("Can't tell", "aiDependentCantTell")):
        expected[key] = sum(1 for k, dep in ai_dep.items() if dep and verdicts[k] == label)
    expected["aiChangedKind"] = sum(1 for n in notices if "kind" in ((n.get("aiUsed") or {}).get("fields") or []))
    expected["aiChangedSchoolYear"] = sum(1 for n in notices if "schoolYear" in ((n.get("aiUsed") or {}).get("fields") or []))
    expected["studentsInRequiredPairs"] = sum(el + fep for el, fep in owed.values())
    for (district, lang), v in verdicts.items():
        expected[f"byLanguage.{lang}.{v}"] = expected.get(f"byLanguage.{lang}.{v}", 0) + 1
    expected["spotlightChineseSchools"] = sum(1 for (cds, lang) in school_lang if lang == "Chinese" and cds[:7] == "3073650")
    es = [v for (d, lang), v in verdicts.items() if lang == "Spanish"]
    other = [v for (d, lang), v in verdicts.items() if lang != "Spanish"]
    expected["foundRateSpanishPercent"] = percent(es.count("Found"), len(es))
    expected["foundRateNonSpanishPercent"] = percent(other.count("Found"), len(other))

    grades = [n["readability"]["fkGrade"] for n in notices if n["kind"] == "annual-parent-rights" and lang_of(n) == "English"
              and n.get("readability") and n["readability"].get("fkGrade") is not None]
    expected["readabilityEnglishMeasured"] = len(grades)
    expected["readabilityMedianGrade"] = round(median(grades), 1)
    expected["readabilityAbove8thGradePercent"] = percent(sum(g > 8 for g in grades), len(grades))

    rules_cache = DATA / "crawl" / "vera_rules.json"
    if rules_cache.is_file():
        cache = json.loads(rules_cache.read_text())
        extra = {json.loads(x)["id"]: json.loads(x) for x in (crawl_dir / "notices.extra.jsonl").read_text().splitlines() if x.strip()}
        failing, tested = Counter(), 0
        for line in (crawl_dir / "notices.jsonl").read_text().splitlines():
            n = json.loads(line)
            x = extra.get(n["id"], {})
            if n["kind"] == "annual-parent-rights" and n["format"] == "pdf" and (n.get("pdf") or {}).get("verapdf") \
                    and not x.get("robotsOverride") and x.get("localPdf") in cache:
                tested += 1
                for rule in {f"{r[1]}-{r[2]}" for r in cache[x["localPdf"]]["rules"]}:
                    failing[rule] += 1
        expected["pdfUaRulesTested"] = tested
        for i, (_, n) in enumerate(sorted(failing.items(), key=lambda kv: (-kv[1], kv[0]))[:10], 1):
            expected[f"pdfUaTopRule{i}Pdfs"] = n
    return expected


def compare(expected, manifest_summary):
    bad = [(k, v, manifest_summary.get(k)) for k, v in expected.items() if manifest_summary.get(k) != v]
    extra_by_language = [k for k in manifest_summary if k.startswith("byLanguage.") and k not in expected]
    return bad, extra_by_language


if __name__ == "__main__":
    summary = json.loads((LIVE / "manifest.json").read_text())["summary"]
    want = recount()
    bad, extra = compare(want, summary)
    print(f"recounted {len(want)} numbers; published summary has {len(summary)}")
    for key, mine, published in bad:
        print(f"DIFFERENT {key}: recount {mine} vs manifest {published}")
    for key in extra:
        print(f"EXTRA in manifest only: {key}")
    print("MATCH" if not bad and not extra else "MISMATCH")
    sys.exit(1 if bad or extra else 0)
