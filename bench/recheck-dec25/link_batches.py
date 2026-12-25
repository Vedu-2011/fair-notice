"""Split links-input.json (already shuffled) into blind batches of at most 20, and join the results.

  link_batches.py split      writes link-check/L01.json ... : number, district, language, link. Nothing says where a link came from.
  link_batches.py join       checks link-check/L*-result.json against what was really opened, then writes links-checked.json
  link_batches.py second     the same check for the second look (L13, L14), then writes second-look.json
"""
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
FOLDER = HERE / "link-check"
SIZE = 20
RESULTS = {"RIGHT", "WRONG", "DEAD", "BLOCKED"}
CHECKER = "k"
SECOND = ("L13", "L14")  # the second look: numbered on their own, opened again into an empty page store


def flat(text):
    return re.sub(r"[\W_]+", "", unicodedata.normalize("NFC", text or "")).lower()  # some sites store accents as two characters


def saved_text(batch, link, state=HERE / "_state"):
    key = hashlib.sha256(link.encode()).hexdigest()[:20] + ".json"
    if not (state / "opened" / f"{batch}-{CHECKER}" / key).exists():
        return None
    page = json.loads((state / "pages" / key).read_text())
    links = " ".join(" ".join(x) for x in page.get("links", []))
    return flat(" ".join(page.get("pages", [])) + page.get("text", "") + page.get("title", "") + links), bool(page.get("pictures"))


def problem(batch, r, tried, state=HERE / "_state"):
    if r.get("result") not in RESULTS:
        return "bad result word"
    if (batch, r["link"]) not in tried:
        return "never asked for with browse.py"
    if r["result"] != "RIGHT":
        return None
    copy = saved_text(batch, r["link"], state)
    if copy is None:
        return "RIGHT but never opened"
    if r.get("year") not in ("2026-27", "2025-26") or r.get("evidence") not in ("opened", "listed"):
        return "RIGHT without year or evidence"
    text, scan = copy
    proof = flat(re.sub(r"^p\.\d+: ", "", r.get("proof") or ""))  # browse.py puts the page number in front of a matching line
    return None if scan or (len(proof) >= 8 and proof in text) else "proof is not on that page"


def split():
    FOLDER.mkdir(exist_ok=True)
    links = json.loads((HERE / "links-input.json").read_text())
    for n in range(0, len(links), SIZE):
        batch = [{k: x[k] for k in ("n", "district", "language", "link")} for x in links[n:n + SIZE]]
        (FOLDER / f"L{n // SIZE + 1:02d}.json").write_text(json.dumps(batch, indent=1, ensure_ascii=False) + "\n")
    print(len(list(FOLDER.glob("L??.json"))), "batches")


def asked(state):
    return {(e["pair"], e["url"]) for e in map(json.loads, (state / "log.jsonl").read_text().splitlines()) if e["checker"] == CHECKER}


def second():
    """second-look.json: one row per link, plus confirmed = this pair has a link the second look found RIGHT."""
    state, rows = HERE / "_state/second", []
    for batch in SECOND:
        links = {x["n"]: x for x in json.loads((FOLDER / f"{batch}.json").read_text())}
        results = {r["n"]: r for r in json.loads((FOLDER / f"{batch}-result.json").read_text())}
        for n, x in links.items():
            r = {**results[n], "pair": x["pair"], "link": x["link"]}
            why = problem(batch, r, asked(state), state)
            print(x["pair"], r["result"], why or "ok")
            rows.append({**r, "kept": why is None})
    good = {r["pair"] for r in rows if r["kept"] and r["result"] == "RIGHT"}
    (HERE / "second-look.json").write_text(json.dumps([{**r, "confirmed": r["pair"] in good} for r in rows], indent=1, ensure_ascii=False) + "\n")


def join():
    tried = asked(HERE / "_state")
    links = {x["n"]: x for x in json.loads((HERE / "links-input.json").read_text())}
    out, bad = {}, []
    for path in sorted(FOLDER.glob("L??-result.json")):
        batch = path.name[:3]
        if batch in SECOND:
            continue
        for r in json.loads(path.read_text()):
            r = {**r, "pair": links[r["n"]]["pair"], "link": links[r["n"]]["link"]}
            if why := problem(batch, r, tried):
                bad.append((batch, r["n"], r["result"], why, r["link"]))
            else:
                out[r["n"]] = r
    (HERE / "links-checked.json").write_text(json.dumps([out[n] for n in sorted(out)], indent=1, ensure_ascii=False) + "\n")
    print(len(out), "kept of", len(links), "| not kept:", *bad, sep="\n  ")
    print("missing:", [n for n in links if n not in out])


{"split": split, "join": join, "second": second}[sys.argv[1]]()
