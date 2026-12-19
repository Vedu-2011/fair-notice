"""For every blind-test pair the checkers confirmed as posted (consensus YES), how did they know: did a checker open the file,
or did they only see a title in a list (evidence "listed")? Reads bench/results.json, bench/results-dec17.json and the raw checker
answers in ~/Hackathons/_data/fairnotice/bench/answers/ (not in git). Run from the repo root:  python3 bench/evidence_basis.py
Prints the counts used in docs/paper/REVIEW.md and the preprint (section 6.3). No network, no randomness."""
import json, collections, os
A = os.path.expanduser("~/Hackathons/_data/fairnotice/bench/answers/")

def basis(pid):
    ev = []
    for c in "abc":
        f = f"{A}{pid}-{c}.json"
        if os.path.exists(f):
            a = json.load(open(f))
            if a["answer"] == "YES": ev.append(a["evidence"])
    return "opened by a checker" if "opened" in ev else "title only"

b1 = json.load(open("bench/results.json"))["rows"]
b2 = json.load(open("bench/results-dec17.json"))["rows"]
def tally(rows, keep):
    return dict(collections.Counter(basis(r["id"]) for r in rows if r["consensus"] == "YES" and keep(r)))
print("test 1, crawler said Found, checkers YES (right):", tally(b1, lambda r: r["crawl"] == "Found"))
print("test 1, crawler said Not found online, checkers YES (wrong):", tally(b1, lambda r: r["crawl"] == "Not found online"))
for g in ("Found-opened", "Found-link-only", "Not found online"):
    print(f"test 2, group {g}, checkers YES:", tally(b2, lambda r, g=g: r["group"] == g))
