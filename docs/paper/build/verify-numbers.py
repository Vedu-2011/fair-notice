"""Recompute every number used in docs/paper/fair-notice-preprint.md from the published files.
Run from the repo root:  python3 docs/paper/build/verify-numbers.py
Prints one line per number so each can be traced. No network, no randomness."""
import json, collections, math
D = "public-data/live/"
L = lambda f: json.load(open(D + f))
man, fin, noti, dist, sch, need = (L(x) for x in ["manifest.json", "findings.json", "notices.json", "districts.json", "schools.json", "language-needs.json"])
s = man["summary"]

def wilson(k, n, z=1.96):
    p = k / n; d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return round(100 * (c - h), 1), round(100 * (c + h), 1)

def show(k, v): print(f"{k} = {v}")

# --- verdicts
V = collections.Counter(f["verdict"] for f in fin)
show("pairs", len(fin)); show("verdicts", dict(V))
for v in V: show(f"pct {v}", round(100 * V[v] / len(fin), 1))
opened = sum(1 for f in fin if f["verdict"] == "Found" and not any(e.get("kind") == "link-only" for e in f["evidence"]))
show("Found evidence kinds", dict(collections.Counter(e["kind"] for f in fin if f["verdict"] == "Found" for e in f["evidence"])))
show("manifest foundOpened/foundLinkOnly", (s["foundOpened"], s["foundLinkOnly"]))
sp = collections.Counter(f["verdict"] for f in fin if f["language"] == "Spanish")
ot = collections.Counter(f["verdict"] for f in fin if f["language"] != "Spanish")
show("Spanish", dict(sp)); show("Spanish total", sum(sp.values())); show("other", dict(ot)); show("other total", sum(ot.values()))
show("Spanish found pct", round(100 * sp["Found"] / sum(sp.values()), 1)); show("other found pct", round(100 * ot["Found"] / sum(ot.values()), 1))
show("languages in pairs", len({f["language"] for f in fin}))
show("districts in pairs", len({f["districtCds"] for f in fin}))
show("aiDependent flags", sum(1 for f in fin if f.get("aiDependent")))
show("aiDependent by verdict", dict(collections.Counter(f["verdict"] for f in fin if f.get("aiDependent"))))

# --- who owes what
show("districts statewide / crawled-with-need / not crawled", (s["districtsStatewide"], s["districtsOwingALanguage"], s["districtsNotCrawled"]))
show("school pairs statewide / crawled / uncrawled", (s["schoolPairsStatewide"], s["schoolLanguagePairs"], s["schoolPairsInUncrawledDistricts"]))
show("districts file rows (crawled)", len(dist)); show("schools at 15% (crawled districts)", len(sch)); show("need rows", len(need))
show("need rows level", dict(collections.Counter(n["level"] for n in need)))
bad = [n for n in need if (n["el"] + n["fep"]) * 100 >= n["enrollment"] * 15 and not n["meetsThreshold"]]
show("rows meeting 15% by integer math but flagged not", len(bad))
show("school-level need rows <50 students", sum(1 for n in need if n["level"] == "school" and n["enrollment"] < 50))
show("students in required pairs / found / notfound / canttell", (s["studentsInRequiredPairs"], s["studentsInFoundPairs"], s["studentsInNotFoundPairs"], s["studentsInCantTellPairs"]))
for k in ("studentsInFoundPairs", "studentsInNotFoundPairs", "studentsInCantTellPairs"): show("pct " + k, round(100 * s[k] / s["studentsInRequiredPairs"], 1))
show("districts with a current notice", s["districtsWithCurrentNotice"])

# --- documents + pdf
show("documents", len(noti)); show("by kind", dict(collections.Counter(n["kind"] for n in noti))); show("by format", dict(collections.Counter(n["format"] for n in noti)))
pdf = [n for n in noti if n.get("pdf")]
show("pdfs checked/tagged", (len(pdf), sum(1 for n in pdf if n["pdf"]["tagged"])))
show("manifest pdfsChecked/pdfsTagged/pct", (s["pdfsChecked"], s["pdfsTagged"], s["pdfsTaggedPercent"]))
hero = [n for n in pdf if n["kind"] == "annual-parent-rights"]
show("annual-notice pdfs", len(hero))
for key in ("tagged", "titleSet", "langSet", "hasText"): show("annual pdf " + key, sum(1 for n in hero if n["pdf"][key]))
show("annual pdf all three plain checks", sum(1 for n in hero if n["pdf"]["tagged"] and n["pdf"]["titleSet"] and n["pdf"]["langSet"]))
show("manifest hero", {k: s[k] for k in ("heroPdfsChecked", "heroPdfsTagged", "heroPdfsTitled", "heroPdfsLangSet", "heroPdfsThreeChecks", "heroPdfUaTested", "heroPdfUaPassed", "heroSkippedRobots")})
show("pdf/ua passed / tested (all pdfs)", (s["pdfUaPass"], s["pdfUaChecked"]))
show("robots not opened", s["documentsNotOpenedForRobots"])
show("readability measured / median grade / pct above 8", (s["readabilityEnglishMeasured"], s["readabilityMedianGrade"], s["readabilityAbove8thGradePercent"]))
rg = sorted(n["readability"]["fkGrade"] for n in noti if n["kind"] == "annual-parent-rights" and n.get("readability") and n["readability"].get("fkGrade") is not None and n["languageDetected"] == "English")
if rg: show("recomputed: English annual notices graded / median grade / above 8", (len(rg), rg[len(rg)//2] if len(rg)%2 else round((rg[len(rg)//2-1]+rg[len(rg)//2])/2,2), round(100*sum(1 for g in rg if g>8)/len(rg),1)))
# --- AI
ai = [n for n in noti if n.get("aiUsed")]
show("AI-labeled documents", len(ai)); show("AI fields", dict(collections.Counter(tuple(n["aiUsed"]["fields"]) for n in ai)))
show("manifest ai", (man["ai"]["labeled"], s["aiChangedKind"], s["aiChangedSchoolYear"], s["aiDependent"]))
# --- rigor.json
r = L("rigor.json")
for k, v in r["fields"].items(): show("second reader " + k, (v["agree"], v["n"], v["agreementPct"], v["wilson95"], "kappa", v["kappa"], "both", v["bothAgree"], v["bothAnswered"], v["bothAgreementPct"], v["bothWilson95"]))
# --- blind tests
b1 = json.load(open("bench/results.json")); b2 = json.load(open("bench/results-dec17.json"))
show("bench/results.json keys", list(b1.keys())[:12]); show("bench/results-dec17.json keys", list(b2.keys())[:12])
sw = json.load(open("bench/rigor/swap.json")); show("swap keys", list(sw.keys())[:15])
for a, b in ((27, 27), (28, 37), (9, 37), (35, 36), (21, 31), (10, 31), (16, 17), (19, 19), (178, 181), (796, 803), (7, 803)):
    show(f"wilson {a}/{b}", (round(100 * a / b, 1), wilson(a, b)))
for a, b in ((34, 35), (11, 11), (41, 42), (7, 8), (18, 19), (458, 504), (323, 504), (257, 504), (294, 504), (160, 504), (745, 5052)):
    show(f"wilson/pct {a}/{b}", (round(100 * a / b, 1), wilson(a, b)))

# --- added in the Dec 19 review pass (docs/paper/REVIEW.md)
c = collections.Counter((n["districtCds"], n["language"]) for n in need)
one = [k for k, x in c.items() if x == 1]
vv = {(f["districtCds"], f["language"]): f["verdict"] for f in fin}
show("pairs resting on one school only", (len(one), round(100 * len(one) / len(fin), 1), dict(collections.Counter(vv[k] for k in one))))
yrs = collections.Counter()
nid = {n["id"]: n for n in noti}
for f in fin:
    if f["verdict"] == "Found":
        yrs[tuple(sorted({str(nid[e["noticeId"]]["schoolYear"]) for e in f["evidence"] if e.get("noticeId") in nid}))] += 1
show("Found by school year of the notice behind it", dict(yrs))
show("districts behind the 504 annual-notice PDFs", len({n["districtCds"] for n in hero}))
show("annual-notice PDFs by language detected (top 5)", collections.Counter(n["languageDetected"] for n in hero).most_common(5))
sj = json.load(open("bench/rigor/swap.json"))
show("swap: base matches published / changed / moves / aiDependent kept", (sj["baseMatchesPublished"], sj["changed"], sj["changedMoves"], sj["aiDependentKept"]))
show("swap: changed pairs marked aiDependent", sum(1 for p in sj["pairsChanged"] if p["aiDependent"]))
show("wilson 800/803 and 3/803", (round(100 * 800 / 803, 1), wilson(800, 803), wilson(3, 803)))
show("wilson 5/8 (earlier Can't tell pairs the checkers could settle)", (round(100 * 5 / 8, 1), wilson(5, 8)))
