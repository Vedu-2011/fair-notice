"""Step 4: score the blind checks once. Reads bench/sample-seed.json + answers/*.json; writes bench/results.json and prints tables.

Consensus: checkers a and b agree -> that answer. They disagree -> checker c decides (majority of a, b, c). All three different -> UNRESOLVED.
"""
import json, sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ANS = Path.home() / "Hackathons" / "_data" / "fairnotice" / "bench" / "answers"


def load():
    sample = json.loads((HERE / "sample-seed.json").read_text())["items"]
    ans = defaultdict(dict)
    for f in sorted(ANS.glob("P*-*.json")):
        d = json.loads(f.read_text())
        ans[d["pair"]][d["checker"]] = d
    return sample, ans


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


def main():
    sample, ans = load()
    rows = []
    for it in sample:
        cons, votes = consensus(ans.get(it["id"], {}))
        urls = [ans[it["id"]][c].get("url") for c in ("a", "b", "c") if c in ans.get(it["id"], {}) and ans[it["id"]][c].get("answer") == "YES"]
        rows.append({"id": it["id"], "district": it["district"], "language": it["language"], "crawl": it["verdict"],
                     "consensus": cons, "votes": votes, "agreeAB": (len(votes) >= 2 and votes[0] == votes[1]),
                     "yesUrls": urls, "notes": {c: ans[it["id"]][c].get("notes") for c in ans.get(it["id"], {})}})
    out = {"scored": len(rows), "rows": rows}
    by = defaultdict(Counter)
    for r in rows:
        by[r["crawl"]][r["consensus"]] += 1
    out["table"] = {k: dict(v) for k, v in by.items()}
    ab = [r for r in rows if len(r["votes"]) >= 2]
    out["agreement"] = {"pairsWithBoth": len(ab), "agreed": sum(r["agreeAB"] for r in ab),
                        "thirdVoteNeeded": sum(1 for r in ab if not r["agreeAB"])}
    (HERE / "results.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps(out["table"], indent=1)); print(out["agreement"])
    missing = [r["id"] for r in rows if r["consensus"] == "MISSING"]
    print("missing:", missing)


main()
