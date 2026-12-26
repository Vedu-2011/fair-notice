"""Save one checker's answer, after checking it against what that checker really opened.

  answer.py <pair-id> <checker-id>   (the JSON answer on standard input)

A YES must point to an address this checker opened, and its proof must be word for word in the saved copy of that page.
Prints SAVED, or says what to fix.
"""
import hashlib
import json
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
STATE = Path(os.environ.get("RECHECK_STATE", HERE / "_state"))  # the second look uses an empty folder, so every link is really opened again
ANSWERS = {"YES", "NO", "CANT_CHECK"}
YEARS = {"2026-27", "2025-26"}


def flat(text):
    return re.sub(r"[\W_]+", "", text).lower()


def opened_copy(pair, checker, url):
    key = hashlib.sha256(url.encode()).hexdigest()[:20] + ".json"
    if not (STATE / "opened" / f"{pair}-{checker}" / key).exists():
        return None
    return json.loads((STATE / "pages" / key).read_text())


def problems(pair, checker, a):
    if a.get("answer") not in ANSWERS:
        return [f"answer must be one of {sorted(ANSWERS)}"]
    if not a.get("notes"):
        return ["notes is empty"]
    if a["answer"] != "YES":
        return []
    if a.get("evidence") not in ("opened", "listed"):
        return ['evidence must be "opened" or "listed"']
    if a.get("year") not in YEARS:
        return [f"a YES needs year, one of {sorted(YEARS)}"]
    source = a.get("link") if a["evidence"] == "opened" else a.get("listedOn")
    if not a.get("link") or not source:
        return ["a YES needs link (and listedOn, the page that lists it, when evidence is listed)"]
    copy = opened_copy(pair, checker, source)
    if copy is None:
        return [f"you never opened {source} with browse.py; give the exact address you typed"]
    if a.get("proofFrom") == "picture" and copy.get("pictures"):
        return []
    text = flat(" ".join(copy.get("pages", [])) + copy.get("text", "") + copy.get("title", "") + " ".join(" ".join(x) for x in copy.get("links", [])))
    proof = flat(a.get("proof") or "")
    return [] if len(proof) >= 8 and proof in text else ["proof is not word for word on that page; copy the line exactly (one line, no '...')"]


def main():
    pair, checker = sys.argv[1:3]
    answer = json.loads(sys.stdin.read())
    wrong = problems(pair, checker, answer)
    if wrong:
        sys.exit("NOT SAVED: " + "; ".join(wrong))
    folder = HERE / "answers"
    folder.mkdir(exist_ok=True)
    loads = len(list((STATE / "opened" / f"{pair}-{checker}").glob("*.json")))
    saved = {"pair": pair, "checker": checker, **answer, "pagesOpened": loads}
    (folder / f"{pair}-{checker}.json").write_text(json.dumps(saved, indent=1, ensure_ascii=False) + "\n")
    print("SAVED")


main()
