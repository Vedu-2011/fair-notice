"""Score the Dec 17 fresh blind test ONCE. Reads bench/sample-dec17.json + answers/F*-*.json; writes bench/results-dec17.json.

Consensus is the same as score.py: a and b agree -> that answer; they disagree -> c decides by majority; all different -> UNRESOLVED.
Crawl "Found" is right when consensus is YES (checker found the notice in that language), wrong when NO.
Crawl "Not found online" is right when consensus is NO, wrong when YES.
CANT_CHECK / UNRESOLVED / MISSING are unsettled: reported separately, and also shown as a worst case (counted as not right).
"""
import json
import math
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ANS = Path.home() / "Hackathons" / "_data" / "fairnotice" / "bench" / "answers"
Z = 1.96


def wilson(k, n):
    if n == 0:
        return None
    p = k / n
    d = 1 + Z * Z / n
    c = (p + Z * Z / (2 * n)) / d
    h = Z * math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n)) / d
    return [round(100 * max(0.0, c - h), 1), round(100 * min(1.0, c + h), 1)]


def consensus(a):
    votes = [a[c]["answer"] for c in ("a", "b", "c") if c in a]
    if "a" not in a or "b" not in a:
        return "MISSING", votes
    if a["a"]["answer"] == a["b"]["answer"]:
        return a["a"]["answer"], votes
    if "c" not in a:
        return "MISSING", votes
    top, n = Counter(votes).most_common(1)[0]
    return (top if n >= 2 else "UNRESOLVED"), votes


def right_wrong(group, cons):
    if cons in ("YES", "NO"):
        good = "YES" if group.startswith("Found") else "NO"
        return "right" if cons == good else "wrong"
    return "unsettled"


def summarize(rows):
    c = Counter(r["outcome"] for r in rows)
    right, wrong, uns = c["right"], c["wrong"], c["unsettled"]
    settled = right + wrong
    return {
        "pairs": len(rows),
        "right": right, "wrong": wrong, "unsettled": uns,
        "precisionSettledPct": round(100 * right / settled, 1) if settled else None,
        "wilson95Settled": wilson(right, settled),
        "worstCaseUnsettledNotRightPct": round(100 * right / len(rows), 1) if rows else None,
        "wilson95Worst": wilson(right, len(rows)),
    }


def main():
    sample = json.loads((HERE / "sample-dec17.json").read_text())["items"]
    ans = defaultdict(dict)
    for f in sorted(ANS.glob("F*-*.json")):
        d = json.loads(f.read_text())
        ans[d["pair"]][d["checker"]] = d
    rows = []
    for it in sample:
        a = ans.get(it["id"], {})
        cons, votes = consensus(a)
        rows.append({
            "id": it["id"], "district": it["district"], "language": it["language"],
            "group": it["group"], "crawl": it["verdict"],
            "spanish": it["language"] == "Spanish",
            "consensus": cons, "votes": votes, "outcome": right_wrong(it["group"], cons),
            "thirdCheckerUsed": "c" in a,
            "yesUrls": [a[c].get("url") for c in ("a", "b", "c") if c in a and a[c].get("answer") == "YES"],
            "notes": {c: a[c].get("notes") for c in a},
            "evidence": {c: a[c].get("evidence") for c in a},
        })
    out = {"scoredPairs": len(rows), "rows": rows, "groups": {}, "groupsSpanish": {}, "groupsOther": {}}
    for g in ("Found-opened", "Found-link-only", "Not found online"):
        sub = [r for r in rows if r["group"] == g]
        out["groups"][g] = summarize(sub)
        out["groupsSpanish"][g] = summarize([r for r in sub if r["spanish"]])
        out["groupsOther"][g] = summarize([r for r in sub if not r["spanish"]])
    found = [r for r in rows if r["group"].startswith("Found")]
    out["groups"]["Found-all"] = summarize(found)
    a_b = [r for r in rows if len(r["votes"]) >= 2]
    out["agreement"] = {"pairsWithBoth": len(a_b),
                        "aAndBAgreed": sum(1 for r in a_b if r["votes"][0] == r["votes"][1]),
                        "thirdCheckerNeeded": sum(1 for r in rows if r["thirdCheckerUsed"])}
    out["consensusCounts"] = {g: dict(Counter(r["consensus"] for r in rows if r["group"] == g))
                              for g in ("Found-opened", "Found-link-only", "Not found online")}
    out["misses"] = [{k: r[k] for k in ("id", "district", "language", "group", "consensus", "votes", "yesUrls", "notes")}
                     for r in rows if r["outcome"] == "wrong"]
    out["unsettled"] = [{k: r[k] for k in ("id", "district", "language", "group", "consensus", "votes", "notes")}
                        for r in rows if r["outcome"] == "unsettled"]
    (HERE / "results-dec17.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    for g, s in out["groups"].items():
        print(g, s)
    print(out["agreement"])
    print("misses:", [m["id"] for m in out["misses"]])
    print("unsettled:", [m["id"] for m in out["unsettled"]])


main()
