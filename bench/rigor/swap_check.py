"""AI-rigor check, swap test: would the published verdicts change if the second reader's labels replaced the first AI's?

  cd pipeline/crawl && ~/Hackathons/_data/fairnotice/crawl/.venv/bin/python ../../bench/rigor/swap_check.py

Runs the real export + publish code twice into a temp folder (never into public-data/ or out-honor/):
  base = the first AI's labels (the published run)       swap = the second reader's labels for every doc it read
and compares the verdict of every (district, language) pair. Only the label changes; code, crawl and PDF checks are the same.
Writes bench/rigor/swap.json (pair ids + verdicts only; no document text).
"""
import json
import os
import sys
import tempfile
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
sys.path.insert(0, str(REPO / "pipeline/crawl"))
sys.path.insert(0, str(REPO / "pipeline/publish"))
from fncrawl import export  # noqa: E402
from fncrawl.ailabel import load_labels  # noqa: E402
import publish  # noqa: E402
sys.path.insert(0, str(HERE))
from score import norm_lang  # noqa: E402  (same clean-up as the agreement table: "null"/"unknown" -> no answer)

DATA = Path(os.environ.get("FN_DATA_DIR", Path.home() / "Hackathons/_data/fairnotice")).expanduser()
RIGOR = DATA / "rigor"
KIND = {"annual-notice": "annual-parent-rights", "handbook": "handbook", "uniform-complaint": "uniform-complaint", "other": "other"}


def second_labels():
    """url -> second reader's answer, in the first AI's label shape (kind, is_annual_notice, language, school_year)."""
    url = {}
    for f in HERE.glob("sample*.json"):
        url.update({it["id"]: it["url"] for it in json.loads(f.read_text())["items"]})
    out = {}
    for f in RIGOR.glob("answers-*.jsonl"):
        for line in f.read_text().split("\n"):
            if not line.strip():
                continue
            a = json.loads(line)
            if a["id"] not in url:
                continue  # an answer for a document of the later 1,000-document check (pipeline/rigor), not this sample
            lang = norm_lang(a.get("language"))
            out[url[a["id"]]] = dict(kind=KIND.get(a.get("doc_type"), "other"), is_annual_notice=bool(a.get("parent_rights_notice")),
                                     language=lang, school_year=a.get("school_year"))
    return out


def run(labels, folder):
    b = export.build("honor", None, labels)
    src = folder / "out-honor"
    src.mkdir(parents=True)
    (src / "notices.jsonl").write_text("".join(json.dumps(n, ensure_ascii=False) + "\n" for n in b["notices"]))
    (src / "notices.extra.jsonl").write_text("".join(json.dumps(e, ensure_ascii=False) + "\n" for e in b["extras"]))
    export.write_districts_csv(b["per_district"], src)
    (src / "health.json").write_text(json.dumps(b["health"], ensure_ascii=False, indent=1))  # without it the "Not found online" gate is off and the base run differs from the published answers
    out = folder / "public"
    publish.build(folder, DATA / "raw", out)
    return {(f["districtCds"], f["language"]): f for f in json.loads((out / "findings.json").read_text())}


def main():
    first = load_labels()
    swapped = second_labels()
    labels2 = {u: ({**lab, "parsed": swapped[u]} if u in swapped and lab.get("parsed") else lab) for u, lab in first.items()}
    print(f"{len(first)} first-AI labels; {sum(1 for u in swapped if first.get(u, {}).get('parsed'))} replaced by the second reader")
    with tempfile.TemporaryDirectory() as tmp:
        base = run(first, Path(tmp) / "base")
        swap = run(labels2, Path(tmp) / "swap")
    live = {(f["districtCds"], f["language"]): f for f in json.loads((REPO / "public-data/live/findings.json").read_text())}
    same_as_live = sum(1 for k, f in base.items() if k in live and live[k]["verdict"] == f["verdict"])
    changed = [dict(districtCds=k[0], language=k[1], published=base[k]["verdict"], withSecondReader=swap[k]["verdict"],
                    aiDependent=bool(live.get(k, {}).get("aiDependent")))
               for k in sorted(base) if k in swap and swap[k]["verdict"] != base[k]["verdict"]]
    dep = [k for k, f in live.items() if f.get("aiDependent")]
    res = dict(pairs=len(base), baseMatchesPublished=same_as_live, publishedPairs=len(live), changed=len(changed),
               changedMoves=dict(Counter(f"{c['published']} -> {c['withSecondReader']}" for c in changed)),
               aiDependent=len(dep), aiDependentKept=sum(1 for k in dep if k in swap and swap[k]["verdict"] == live[k]["verdict"]),
               pairsChanged=changed)
    (HERE / "swap.json").write_text(json.dumps(res, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps({k: v for k, v in res.items() if k != "pairsChanged"}, indent=1))
    for c in changed:
        print(c)


if __name__ == "__main__":
    main()
