"""Re-score the Dec 17 FRESH sample (79 pairs, ids F01..F79) with the verdicts after the job-500 fixes.
The checker answers are the ones already saved in bench/results-dec17.json; no checker is run again.

  python bench/rescore_fresh.py <old findings.json> <new findings.json>      # writes bench/rescore-dec17-fresh.json, prints a summary

NOT a new blind test: the misses of this sample were used to find the fixes, so the numbers are an upper bound."""
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from rescore import written, index  # noqa: E402


def wilson(k, n, z=1.96):
    if n == 0:
        return None
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return [round(100 * max(0.0, c - h), 1), round(100 * min(1.0, c + h), 1)]


def outcome(verdict, consensus):
    """right / wrong / unsettled / not-scored, for one pair."""
    if verdict == "Can't tell" or consensus not in ("YES", "NO"):
        return "unsettled" if verdict != "Can't tell" else "cant-tell"
    good = "YES" if verdict == "Found" else "NO"
    return "right" if consensus == good else "wrong"


def main(old_p, new_p):
    sample = json.loads((HERE / "sample-dec17.json").read_text())["items"]
    cons = {r["id"]: r["consensus"] for r in json.loads((HERE / "results-dec17.json").read_text())["rows"]}
    old, new = index(json.loads(Path(old_p).read_text())), index(json.loads(Path(new_p).read_text()))
    rows, by = [], defaultdict(Counter)
    for it in sample:
        k = (it["districtCds"], written(it["language"]))
        nv = new.get(k, "no longer a pair")
        o = outcome(nv, cons[it["id"]])
        rows.append(dict(id=it["id"], district=it["district"], language=it["language"], was=it["verdict"], now=nv, checkers=cons[it["id"]], outcome=o))
        by[nv][o] += 1
    summary = {}
    for v in ("Found", "Not found online"):
        c = by[v]
        settled = c["right"] + c["wrong"]
        summary[v] = dict(right=c["right"], wrong=c["wrong"], unsettled=c["unsettled"], settled=settled,
                          precisionSettledPct=round(100 * c["right"] / settled, 1) if settled else None, wilson95=wilson(c["right"], settled))
    out = dict(label="after fixes, same sample - NOT a new blind test", sample=len(rows), summary=summary,
               cantTellNow=sum(1 for r in rows if r["now"] == "Can't tell"), rows=rows,
               statewide=dict(before=dict(Counter(old.values())), after=dict(Counter(new.values())), pairsBefore=len(old), pairsAfter=len(new)))
    (HERE / "rescore-dec17-fresh.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps(summary, indent=1)); print(json.dumps(out["statewide"]))
    for r in rows:
        if r["was"] != r["now"]:
            print(f'{r["id"]} {r["district"]} / {r["language"]}: {r["was"]} -> {r["now"]} (checkers: {r["checkers"]}, {r["outcome"]})')


if __name__ == "__main__":
    main(*sys.argv[1:3])
