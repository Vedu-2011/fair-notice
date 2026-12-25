"""Split links-input.json (already shuffled) into blind batches of at most 20, and join the results.

  link_batches.py split      writes link-check/L01.json ... : number, district, language, link. Nothing says where a link came from.
  link_batches.py join       checks link-check/L*-result.json against what was really opened, then writes links-checked.json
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


def flat(text):
    return re.sub(r"[\W_]+", "", unicodedata.normalize("NFC", text or "")).lower()  # some sites store accents as two characters


def saved_text(batch, link):
    key = hashlib.sha256(link.encode()).hexdigest()[:20] + ".json"
    if not (HERE / "_state/opened" / f"{batch}-{CHECKER}" / key).exists():
        return None
    page = json.loads((HERE / "_state/pages" / key).read_text())
    links = " ".join(" ".join(x) for x in page.get("links", []))
    return flat(" ".join(page.get("pages", [])) + page.get("text", "") + page.get("title", "") + links), bool(page.get("pictures"))


def problem(batch, r, tried):
    if r.get("result") not in RESULTS:
        return "bad result word"
    if (batch, r["link"]) not in tried:
        return "never asked for with browse.py"
    if r["result"] != "RIGHT":
        return None
    copy = saved_text(batch, r["link"])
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


def join():
    tried = {(e["pair"], e["url"]) for e in map(json.loads, (HERE / "_state/log.jsonl").read_text().splitlines()) if e["checker"] == CHECKER}
    links = {x["n"]: x for x in json.loads((HERE / "links-input.json").read_text())}
    out, bad = {}, []
    for path in sorted(FOLDER.glob("L??-result.json")):
        batch = path.name[:3]
        for r in json.loads(path.read_text()):
            r = {**r, "pair": links[r["n"]]["pair"], "link": links[r["n"]]["link"]}
            if why := problem(batch, r, tried):
                bad.append((batch, r["n"], r["result"], why, r["link"]))
            else:
                out[r["n"]] = r
    (HERE / "links-checked.json").write_text(json.dumps([out[n] for n in sorted(out)], indent=1, ensure_ascii=False) + "\n")
    print(len(out), "kept of", len(links), "| not kept:", *bad, sep="\n  ")
    print("missing:", [n for n in links if n not in out])


{"split": split, "join": join}[sys.argv[1]]()
