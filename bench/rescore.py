"""Dec 17 re-score: the SAME 80 sampled pairs, the new crawler's verdicts, the checker answers already saved (no checker is re-run).

  python bench/rescore.py <old findings.json> <new findings.json>      # writes bench/rescore-dec17.json, prints markdown

NOT a fresh blind test: the 80 pairs were used to find the gaps, so the numbers here are an upper bound on how much better the crawler is."""
import json, sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "pipeline" / "publish"))
sys.path.insert(0, str(HERE.parent / "pipeline" / "threshold"))
from publish import WRITTEN  # the sample keeps CDE's spoken names; findings use the written name


def written(lang):
    return WRITTEN.get(lang, lang)
VERDICTS = ("Found", "Not found online", "Can't tell")


def index(findings):
    return {(f["districtCds"], f["language"]): f["verdict"] for f in findings}


def main(old_p, new_p):
    sample = json.loads((HERE / "sample-seed.json").read_text())["items"]
    cons = {r["id"]: r["consensus"] for r in json.loads((HERE / "results.json").read_text())["rows"]}
    old_all, new_all = json.loads(Path(old_p).read_text()), json.loads(Path(new_p).read_text())
    old, new = index(old_all), index(new_all)
    rows, table = [], defaultdict(Counter)
    for it in sample:
        k = (it["districtCds"], written(it["language"]))
        nv = new.get(k, "no longer a pair")
        rows.append(dict(id=it["id"], district=it["district"], language=it["language"], was=it["verdict"], now=nv, checkers=cons[it["id"]]))
        table[nv][cons[it["id"]]] += 1
    changed = [r for r in rows if r["was"] != r["now"]]
    out = dict(sample=len(rows), table={k: dict(v) for k, v in table.items()}, changed=changed,
               statewide=dict(before=dict(Counter(old.values())), after=dict(Counter(new.values())), pairsBefore=len(old), pairsAfter=len(new)))
    # the two errors that matter: said "Not found online" but checkers found a notice; said "Found" but checkers say none
    out["wrongNotFound"] = [r["id"] for r in rows if r["now"] == "Not found online" and r["checkers"] == "YES"]
    out["wrongFound"] = [r["id"] for r in rows if r["now"] == "Found" and r["checkers"] == "NO"]
    (HERE / "rescore-dec17.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps(out["statewide"], indent=1)); print(json.dumps(out["table"], indent=1))
    print("wrong Not found online:", out["wrongNotFound"], "| wrong Found:", out["wrongFound"])
    for r in changed: print(f'{r["id"]} {r["district"]} / {r["language"]}: {r["was"]} -> {r["now"]} (checkers: {r["checkers"]})')


if __name__ == "__main__":
    main(*sys.argv[1:3])
