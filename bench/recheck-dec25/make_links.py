"""List every link to open again (LINK-RULES.md): the ones Fair Notice cites for its 20 "Found" answers and every one the chatbot gave.

links-input.json is all a link checker may see: pair, district, language, link, in shuffled order. links-source.json says who gave which link.
"""
import json
import random
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
LINK = re.compile(r"https?://[^\s<>\"\]]+")


def links_in(text):
    found = []
    for url in LINK.findall(text):
        while url and (url[-1] in ".,;:*'`_" or (url[-1] == ")" and url.count("(") < url.count(")"))):
            url = url[:-1]
        found.append(url)
    return list(dict.fromkeys(found))


def main():
    blind, source = [], {}
    for item in json.loads((HERE / "sample.json").read_text())["items"]:
        ours = [e["url"] for e in item["evidence"] if e["kind"] == "notice"] if item["verdict"] == "Found" else []
        chat = links_in(json.loads((HERE / "chatbot" / f"{item['id']}.json").read_text())["answer"])
        source[item["id"]] = {"fairNotice": ours, "chatbot": chat}
        blind += [{"pair": item["id"], "district": item["district"], "language": item["language"], "link": u} for u in dict.fromkeys(ours + chat)]
    random.Random(20261225).shuffle(blind)
    blind = [{"n": n, **b} for n, b in enumerate(blind, 1)]
    (HERE / "links-input.json").write_text(json.dumps(blind, indent=1, ensure_ascii=False) + "\n")
    (HERE / "links-source.json").write_text(json.dumps(source, indent=1, ensure_ascii=False) + "\n")
    print(len(blind), "links;", sum(len(s["fairNotice"]) for s in source.values()), "Fair Notice;", sum(len(s["chatbot"]) for s in source.values()), "chatbot")


main()
