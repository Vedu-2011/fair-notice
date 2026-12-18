"""AI-rigor check, scoring: first AI (Haiku labeler) vs second AI reader (Sonnet, blind, different prompt) vs code rules.

  python bench/rigor/score.py          # reads $FN_DATA_DIR/rigor/*, writes bench/rigor/results.json, prints markdown

Agreement is reported two ways per field: over every sampled document (both saying "can't tell" counts as agreeing), and
over the documents where both gave an answer. 95% ranges are Wilson score intervals.
"""
import json
import math
import os
import re
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import code_rules  # noqa: E402

DATA = Path(os.environ.get("FN_DATA_DIR", Path.home() / "Hackathons/_data/fairnotice")).expanduser()
RIGOR = DATA / "rigor"
EXTRAS = DATA / "crawl" / "out-honor" / "notices.extra.jsonl"
LIVE = HERE.parents[1] / "public-data" / "live"

KIND_MAP = {"annual-notice": "annual-parent-rights"}
LANG_ALIASES = {"persian": "farsi", "filipino": "tagalog", "pilipino": "tagalog", "mandarin": "chinese", "cantonese": "chinese",
                "panjabi": "punjabi", "castilian": "spanish", "cambodian": "khmer"}
FIELDS = ("kind", "notice", "language", "schoolYear")


def wilson(k, n, z=1.96):
    if n == 0:
        return None
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return [round(100 * max(0, c - h), 1), round(100 * min(1, c + h), 1)]


def norm_lang(x):
    if not x:
        return None
    s = re.sub(r"\s*\(.*?\)", "", str(x)).strip().lower()
    s = s.split(";")[0].split(",")[0].strip()
    if s in ("", "null", "none", "unknown", "mixed", "multiple"):
        return None
    if s.startswith("chinese"):
        return "chinese"
    return LANG_ALIASES.get(s, s)


def norm_year(y):
    m = re.fullmatch(r"\s*(20\d\d)\s*[-–/]\s*(?:20)?(\d\d)\s*", str(y or ""))
    if not m or (int(m.group(1)) + 1) % 100 != int(m.group(2)):
        return None
    return f"{m.group(1)}-{m.group(2)}"


def norm_kind(k):
    k = KIND_MAP.get(str(k or ""), str(k or ""))
    return k if k in ("annual-parent-rights", "handbook", "uniform-complaint", "other") else None


def first_ai(p):
    return dict(kind=norm_kind(p.get("kind")), notice=bool(p.get("is_annual_notice")), language=norm_lang(p.get("language")),
                schoolYear=norm_year(p.get("school_year")))


def second_ai(a):
    return dict(kind=norm_kind(a.get("doc_type")), notice=bool(a.get("parent_rights_notice")), language=norm_lang(a.get("language")),
                schoolYear=norm_year(a.get("school_year")), confidence=a.get("confidence"))


def by_code(item):
    return dict(kind=code_rules.kind_rule(item), notice=None, language=norm_lang(code_rules.language_rule(item)),
                schoolYear=code_rules.year_rule(item))


def agreement(rows, a, b, field, abstain_ok):
    """abstain_ok: b may abstain (None) and those rows are left out (code rules). Otherwise both-None counts as agreeing."""
    pairs = [(r[a][field], r[b][field]) for r in rows]
    if abstain_ok:
        pairs = [(x, y) for x, y in pairs if y is not None]
    exact = sum(x == y for x, y in pairs)
    both = [(x, y) for x, y in pairs if x is not None and y is not None]
    bk = sum(x == y for x, y in both)
    return dict(n=len(pairs), agree=exact, pct=round(100 * exact / len(pairs), 1) if pairs else None, range=wilson(exact, len(pairs)),
                bothAnswered=len(both), bothAgree=bk, bothPct=round(100 * bk / len(both), 1) if both else None, bothRange=wilson(bk, len(both)))


def load_rows():
    items = {}
    for f in sorted(RIGOR.glob("inputs*.json")):
        for it in json.loads(f.read_text()):
            items[it["id"]] = it
    first = {}
    for f in sorted(RIGOR.glob("first-labels*.json")):
        first.update(json.loads(f.read_text()))
    second = {}
    for f in sorted(RIGOR.glob("answers-*.jsonl")):
        for line in f.read_text().split("\n"):
            if line.strip():
                a = json.loads(line)
                second[a["id"]] = a
    return items, first, second


def used_fields():
    """URL -> fields the AI label changed in the published data (export's aiFields), and the ids of AI-dependent pairs' notices."""
    out = {}
    notices = {n["id"]: n for n in json.loads((LIVE / "notices.json").read_text())}
    for line in EXTRAS.read_text().split("\n"):
        if line.strip():
            x = json.loads(line)
            if x.get("aiFields") and x["id"] in notices:
                out[notices[x["id"]]["url"]] = x["aiFields"]
    return out


def main():
    sample = json.loads((HERE / "sample.json").read_text())
    ids = [it["id"] for it in sample["items"]]
    url = {it["id"]: it["url"] for it in sample["items"]}
    for ext in sorted(HERE.glob("sample-random-*.json")):
        s = json.loads(ext.read_text())
        ids += [it["id"] for it in s["items"]]
        url.update({it["id"]: it["url"] for it in s["items"]})
    census = []  # not random: only scored in the "labels that changed published data" table
    for ext in sorted(HERE.glob("sample-census*.json")):
        s = json.loads(ext.read_text())
        census += [it["id"] for it in s["items"]]
        url.update({it["id"]: it["url"] for it in s["items"]})
    items, first, second = load_rows()
    missing = [i for i in ids + census if i not in second]
    used = used_fields()

    def row(i):
        return dict(id=i, url=url[i], ai1=first_ai(first[i]), ai2=second_ai(second[i]), code=by_code(items[i]),
                    hasText=len(items[i]["text"].strip()) >= 50, used=used.get(url[i], []))
    rows = [row(i) for i in ids if i in second]
    census_rows = [row(i) for i in census if i in second]
    res = dict(sampled=len(ids), read=len(rows), census=len(census), censusRead=len(census_rows), notRead=missing, fields={})
    for f in FIELDS:
        res["fields"][f] = dict(ai1_vs_ai2=agreement(rows, "ai1", "ai2", f, False))
        if f != "notice":
            res["fields"][f]["ai1_vs_code"] = agreement(rows, "ai1", "code", f, True)
            res["fields"][f]["ai2_vs_code"] = agreement(rows, "ai2", "code", f, True)
    text_rows = [r for r in rows if r["hasText"]]
    res["withText"] = {f: agreement(text_rows, "ai1", "ai2", f, False) for f in FIELDS}
    res["withText"]["n"] = len(text_rows)
    # The labels that actually changed a published value: does the second reader give the same value?
    used_rows = [r for r in rows + census_rows if r["used"]]
    res["usedLabels"] = {f: agreement([r for r in used_rows if f in r["used"]], "ai1", "ai2", f, False)
                         for f in ("kind", "schoolYear", "language") if any(f in r["used"] for r in used_rows)}
    res["usedLabels"]["documents"] = len(used_rows)
    # The pipeline's own rule for a kind change (ailabel.apply): kind is notice/handbook AND it holds the notice.
    kind_rows = [r for r in used_rows if "kind" in r["used"]]
    promoted = sum(1 for r in kind_rows if r["ai2"]["kind"] in ("annual-parent-rights", "handbook") and r["ai2"]["notice"])
    res["usedLabels"]["kindPromotedBySecondReader"] = dict(n=len(kind_rows), agree=promoted, range=wilson(promoted, len(kind_rows)))
    year_rows = [r for r in used_rows if "schoolYear" in r["used"]]
    res["usedLabels"]["schoolYearSecondReader"] = dict(Counter(
        "same" if r["ai2"]["schoolYear"] == r["ai1"]["schoolYear"] else ("no year" if r["ai2"]["schoolYear"] is None else "other year")
        for r in year_rows))
    res["disagreements"] = [dict(id=r["id"], url=r["url"], field=f, firstAI=r["ai1"][f], secondAI=r["ai2"][f], code=r["code"][f],
                                 confidence=r["ai2"]["confidence"], usedInPublishedData=f in r["used"])
                            for r in rows + census_rows for f in FIELDS if r["ai1"][f] != r["ai2"][f]]
    res["confidence"] = dict(Counter(r["ai2"]["confidence"] for r in rows))
    (HERE / "results.json").write_text(json.dumps(res, indent=1, ensure_ascii=False) + "\n")
    print_md(res)


def fmt(a):
    if not a or not a["n"]:
        return "—"
    r = a["range"]
    return f"{a['agree']} of {a['n']} ({a['pct']}%; {r[0]}–{r[1]}%)"


def fmt_both(a):
    if not a or not a["bothAnswered"]:
        return "—"
    r = a["bothRange"]
    return f"{a['bothAgree']} of {a['bothAnswered']} ({a['bothPct']}%; {r[0]}–{r[1]}%)"


def print_md(res):
    names = dict(kind="Kind of document", notice="Holds the parent-rights notice (yes/no)", language="Language", schoolYear="School year")
    print(f"sampled {res['sampled']}, read {res['read']}, not read {len(res['notRead'])}\n")
    print("| Field | First AI vs second AI (all) | … when both gave an answer | First AI vs code rules (where code answered) | Second AI vs code rules |")
    print("|---|---|---|---|---|")
    for f, v in res["fields"].items():
        print(f"| {names[f]} | {fmt(v['ai1_vs_ai2'])} | {fmt_both(v['ai1_vs_ai2'])} | {fmt(v.get('ai1_vs_code'))} | {fmt(v.get('ai2_vs_code'))} |")
    print(f"\nWith text ({res['withText']['n']} docs): " + "; ".join(f"{names[f]} {fmt(res['withText'][f])}" for f in FIELDS))
    print(f"\nLabels that changed published data ({res['usedLabels']['documents']} docs): "
          + "; ".join(f"{names[f]} {fmt(v)}" for f, v in res["usedLabels"].items() if f in names))
    k = res["usedLabels"]["kindPromotedBySecondReader"]
    print(f"  second reader would also promote {k['agree']} of {k['n']} kind changes ({k['range'][0]}–{k['range'][1]}%); "
          f"school year: {res['usedLabels']['schoolYearSecondReader']}")
    print(f"\n{len(res['disagreements'])} field disagreements; confidence {res['confidence']}")


if __name__ == "__main__":
    main()
