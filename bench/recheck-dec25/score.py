"""Step 4: score Fair Notice and the plain chatbot against the blind key (SCORING.md). Reads files only, prints tables, writes score.json.

Needs: answers/ (a, b, and c when they disagree), chatbot-read.json, links-checked.json, second-look.json.
"""
import json
from collections import Counter
from math import comb, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
GROUPS = ["Not found online", "Found", "Can't tell"]
CLAIM = {"Found": "posted", "Not found online": "not posted", "Can't tell": "can't tell"}


OLD_YEAR = {"R03", "R09", "R19", "R24", "R38", "R47", "R58"}  # chatbot answers that say yes, but the newest yearly notice they could name is 2023-24 or older (SCORING.md)


def load(name, default):
    path = HERE / name
    return json.loads(path.read_text()) if path.exists() else default


def wilson(k, n, z=1.96):
    if not n:
        return "n/a"
    p, d = k / n, 1 + z * z / n
    mid, half = (p + z * z / (2 * n)) / d, z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return f"{k}/{n} = {100 * p:.0f}% ({100 * max(0, mid - half):.0f}% to {100 * min(1, mid + half):.0f}%)"


def saved(pair, checker):
    return load(f"answers/{pair}-{checker}.json", None)


def blind_key(pair):
    """(key, the answers it rests on), or (None, ...) while the pair is unfinished."""
    again = "2" if saved(pair, "a2") and saved(pair, "b2") else ""  # checked again after the download fault (SCORING.md)
    a, b, c = (saved(pair, who + again) for who in "abc")
    if not a or not b:
        return None, [x for x in (a, b) if x]
    if a["answer"] == b["answer"]:
        return a["answer"], [a, b]
    return (c["answer"], [c]) if c else (None, [a, b])


def stricter(key, proofs, keep):
    """The key if only some proofs count: a YES with no kept proof behind it becomes NO."""
    return "NO" if key == "YES" and not any(keep(x) for x in proofs) else key


def mark(claim, key):
    if key not in ("YES", "NO"):
        return "key not settled"
    if claim not in CLAIM.values():
        return "not read"
    if claim == "can't tell":
        return "can't tell"
    return "right" if (claim == "posted") == (key == "YES") else "wrong"


def table(title, rows, claim, key):
    print(f"\n## {title}")
    for group in GROUPS + ["All 60"]:
        some = [r for r in rows if group in (r["fairNotice"], "All 60")]
        c = Counter(mark(r[claim], r[key]) for r in some)
        settled = c["right"] + c["wrong"] + c["can't tell"]
        answered = c["right"] + c["wrong"]
        print(f"{group}: right {wilson(c['right'], settled)} | wrong {wilson(c['wrong'], settled)} | can't tell {c[CLAIM[GROUPS[2]]]}"
              f" | key not settled {c['key not settled']} | right when it answers {wilson(c['right'], answered)}")


def main():
    items = load("sample.json", None)["items"]
    said = {r["pair"]: r["says"] for r in load("chatbot-read.json", [])}
    checked = load("links-checked.json", [])  # pair, link, result, and for a RIGHT one: year, evidence (opened = the document itself, listed = a page that lists it)
    links = {(r["pair"], r["link"]): r["result"] for r in checked}
    looks = load("second-look.json", [])
    for r in looks:  # a link the second look found WRONG no longer counts for anyone
        if r["kept"] and r["result"] == "WRONG":
            links[(r["pair"], r["link"])] = "WRONG"
    checked = [r for r in checked if links[(r["pair"], r["link"])] == r["result"]]
    source, second = load("links-source.json", {}), {r["pair"]: r["confirmed"] for r in looks}
    rows = []
    for item in items:
        pair = item["id"]
        key, basis = blind_key(pair)
        given = source.get(pair, {"fairNotice": [], "chatbot": []})
        helped = key in ("NO", "CANT_CHECK") and any(links.get((pair, u)) == "RIGHT" for u in given["fairNotice"] + given["chatbot"])
        final = "YES" if helped else key
        if item["verdict"] == "Not found online" and final == "YES" and second.get(pair) is not True:
            final = "CANT_CHECK"
        proofs = [x for x in basis if x["answer"] == "YES"] + [r for r in checked if r["pair"] == pair and r["result"] == "RIGHT"]
        rows.append({"pair": pair, "district": item["district"], "language": item["language"], "fairNotice": item["verdict"],
                     "ours": CLAIM[item["verdict"]], "chat": said.get(pair, "?"),
                     "chatStrict": "can't tell" if pair in OLD_YEAR else said.get(pair, "?"), "blind": key, "final": final, "changedByLink": helped,
                     "only2627": stricter(final, proofs, lambda x: x["year"] == "2026-27"),
                     "onlyOpened": stricter(final, proofs, lambda x: x["evidence"] == "opened"),
                     "chatLinks": dict(Counter(links.get((pair, u), "NOT CHECKED") for u in given["chatbot"])),
                     "ourLinks": dict(Counter(links.get((pair, u), "NOT CHECKED") for u in given["fairNotice"]))})
    print("unfinished pairs:", [r["pair"] for r in rows if r["blind"] is None], "| chatbot not read:", [r["pair"] for r in rows if r["chat"] == "?"])
    print("blind key:", Counter((r["fairNotice"], r["blind"]) for r in rows))
    print("changed by a link:", [(r["pair"], r["fairNotice"]) for r in rows if r["changedByLink"]])
    listed = [r for r in rows if r["fairNotice"] == "Not found online"]
    for key in ("blind", "final", "only2627", "onlyOpened"):
        wrong = [r["pair"] for r in listed if r[key] == "YES"]
        open_ = [r["pair"] for r in listed if r[key] not in ("YES", "NO")]
        print(f"the 20 live Not found online, {key}: wrong {wilson(len(wrong), 20)} {wrong} | not settled {open_}")
    for key in ("blind", "final", "only2627", "onlyOpened"):
        table(f"Fair Notice, key = {key}", rows, "ours", key)
        table(f"Chatbot, key = {key}", rows, "chat", key)
    table("Chatbot, key = final, an old-year yes counted as can't tell", rows, "chatStrict", "final")
    for key, field in (("final", "chat"), ("only2627", "chat"), ("onlyOpened", "chat"), ("final", "chatStrict")):
        ours, chat = ({r["pair"] for r in rows if mark(r[k], r[key]) == "right"} for k in ("ours", field))
        a, b = len(ours - chat), len(chat - ours)
        p = min(1, 2 * sum(comb(a + b, i) for i in range(min(a, b) + 1)) / 2 ** (a + b))
        print(f"same pairs, key = {key}, {field}: only Fair Notice right {a} | only the chatbot right {b} | both {len(ours & chat)} | exact sign test p = {p:.3f}")
    for who, claim, field in (("Fair Notice", "ours", "ourLinks"), ("Chatbot", "chat", "chatLinks")):
        posted = [r for r in rows if r[claim] == "posted"]
        print(f"\n{who} says posted: {len(posted)} | with a RIGHT link {wilson(sum('RIGHT' in r[field] for r in posted), len(posted))}"
              f" | no link {sum(not r[field] for r in posted)} | all links in those answers {dict(sum((Counter(r[field]) for r in posted), Counter()))}")
    every = sum((Counter(r["chatLinks"]) for r in rows), Counter())
    print("every chatbot link:", dict(every))
    (HERE / "score.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False) + "\n")


main()
