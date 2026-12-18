"""Build public-data/live/rigor.json: how often a second, separate AI reader agrees with the first AI's labels.

  python pipeline/rigor/build.py

Reads the sample (pipeline/rigor/sample.json), the first AI's labels and the second reader's answers from $FN_DATA_DIR/rigor,
and checks both against the document text with plain code rules where the text can settle it (language by script and common
words, school year printed in the link/file name/text). No document text is written to the output.
"""
import json
import random
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "bench" / "rigor"))
sys.path.insert(0, str(HERE))
import code_rules  # noqa: E402
import make_sample  # noqa: E402
import score  # noqa: E402  (label cleaning: norm_lang, norm_year, norm_kind)
import stats  # noqa: E402

LIVE = ROOT / "public-data" / "live"
EXAMPLE_COUNT = 20
EXAMPLE_SEED = 20261219
FIELD_NAMES = {"language": "language", "kind": "kindOfDocument", "schoolYear": "schoolYear", "notice": "holdsParentRightsNotice"}
EXAMPLE_SHARE = {"language": 6, "kind": 7, "schoolYear": 5, "notice": 2}  # sums to 20; spare slots go to any field
LIMITS = ("The second reader is also an AI (Claude Sonnet, a different model and prompt from the first reader, never shown its "
          "answers). No trained human coder has checked these labels yet. Agreement between two AIs shows the labels are "
          "stable, not that they are right. The text checks use simple code rules, and they only cover the documents where the "
          "text itself names a language or a school year. The sample gives rare languages extra weight (up to 5 documents each), so the "
          "pooled percentages describe this sample, not every labeled document; the percentage ranges also ignore that the sample is "
          "about three quarters of all labeled documents, so they are a little wider than they need to be. The 299 newest readings "
          "ran with the tools switched off; the 701 earlier ones were told in the prompt not to use tools.")


def merge_variants(labels):
    """Same language, different spelling: "traditional chinese" and "simplified chinese" are Chinese."""
    lang = labels["language"]
    return {**labels, "language": "chinese" if lang and "chinese" in lang else lang}


def label_pair(first, second, field):
    return first[field], second[field]


def text_checks(rows):
    """For language and school year: where code can settle it from the text, how often each AI matches that answer."""
    out = {}
    for field in ("language", "schoolYear"):
        both = [(r["first"][field], r["second"][field], r["code"][field]) for r in rows if r["code"][field] is not None]
        matched = sum(x == y == t for x, y, t in both)
        out[field] = dict(
            documentsWhereTextDecides=len(both),
            firstReaderMatchesText=stats.correctness([(a, t) for a, _, t in both]),
            secondReaderMatchesText=stats.correctness([(b, t) for _, b, t in both]),
            bothMatchText=dict(n=len(both), match=matched, matchPct=stats.pct(matched, len(both)), wilson95=stats.wilson(matched, len(both))),
        )
    return out


def pick_examples(rows, count=EXAMPLE_COUNT, seed=EXAMPLE_SEED):
    """Seeded pick of disagreements, spread over the fields (EXAMPLE_SHARE), preferring ones where both readers gave an answer."""
    rng = random.Random(seed)
    by_field = {}
    for r in rows:
        for f in FIELD_NAMES:
            if r["first"][f] != r["second"][f]:
                by_field.setdefault(f, []).append((r, f))
    chosen = []
    for f, quota in EXAMPLE_SHARE.items():
        pool = sorted(by_field.get(f, []), key=lambda x: x[0]["id"])
        both = [x for x in pool if x[0]["first"][f] is not None and x[0]["second"][f] is not None]
        rng.shuffle(both)
        chosen += both[:quota]
    seen = {(r["id"], f) for r, f in chosen}
    leftovers = sorted((x for f in by_field for x in by_field[f] if (x[0]["id"], x[1]) not in seen), key=lambda x: (x[0]["id"], x[1]))
    rng.shuffle(leftovers)
    chosen += leftovers[:max(0, count - len(chosen))]
    return [dict(url=r["url"], field=FIELD_NAMES[f], firstReader=r["first"][f], secondReader=r["second"][f],
                 whatTheTextSays=r["code"].get(f), secondReaderSureness=r["confidence"])
            for r, f in chosen[:count]]


def load_rows(sample):
    items, first, second = {}, {}, {}
    for f in sorted(make_sample.OUT.glob("inputs*.json")):
        items.update({it["id"]: it for it in json.loads(f.read_text())})
    for f in sorted(make_sample.OUT.glob("first-labels*.json")):
        first.update(json.loads(f.read_text()))
    for f in sorted(make_sample.OUT.glob("answers-*.jsonl")):
        for line in f.read_text().split("\n"):
            if line.strip():
                a = json.loads(line)
                second[a["id"]] = a
    rows, unread = [], []
    for it in sample["items"]:
        i = it["id"]
        if i not in second or i not in first or i not in items:
            unread.append(i)
            continue
        s = score.second_ai(second[i])
        rows.append(dict(id=i, url=it["url"], first=merge_variants(score.first_ai(first[i])), second=merge_variants(s), confidence=s.get("confidence"),
                         code=score.by_code(items[i]), language_given=first[i].get("language")))
    return rows, unread


def build(sample, rows, unread, published_urls, reused_ids):
    fields = {}
    for f, name in FIELD_NAMES.items():
        a = stats.agreement([label_pair(r["first"], r["second"], f) for r in rows])
        a["confusion"] = stats.confusion([label_pair(r["first"], r["second"], f) for r in rows]) if f == "language" else None
        fields[name] = {k: v for k, v in a.items() if v is not None or k != "confusion"}
    published = [r for r in rows if r["url"] in published_urls]
    return dict(
        generatedAt=datetime.now().astimezone().isoformat(timespec="seconds"),
        seed=sample["seed"], n=len(rows), drawn=sample["n"], notRead=len(unread), frame=sample["frame"],
        howDrawn=f"Seeded random sample of {sample['n']} of the {sample['frame']} documents the first AI labeled "
                 f"(saved copy exists, robots.txt did not block the file), stratified by the language the first AI gave: every "
                 f"language got up to {sample['floor']} documents first, the rest was filled at random. {sample['languagesInSample']} "
                 f"of {sample['languagesInFrame']} languages appear.",
        firstReader="Claude Haiku (the labeler in the pipeline)",
        secondReader=f"Claude Sonnet, blind: given the same inputs the first AI saw and different instructions, never its answers. "
                     f"{len(reused_ids & {r['id'] for r in rows})} of the readings come from the earlier 900-document run (same "
                     f"instructions); the rest were read in this run.",
        fields=fields,
        textChecks=text_checks(rows),
        publishedDocuments=dict(n=len(published), **{FIELD_NAMES[f]: stats.agreement([label_pair(r["first"], r["second"], f) for r in published])
                                                      for f in ("language", "kind", "schoolYear")}),
        examples=pick_examples(rows),
        limits=LIMITS,
    )


def main():
    sample = json.loads((HERE / "sample.json").read_text())
    rows, unread = load_rows(sample)
    reused = {json.loads(l)["id"] for f in make_sample.OUT.glob("answers-[0-9]*.jsonl") for l in f.read_text().split("\n") if l.strip()}
    published = {n["url"] for n in json.loads((LIVE / "notices.json").read_text())}
    out = build(sample, rows, unread, published, reused)
    (LIVE / "rigor.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print(f"read {out['n']} of {out['drawn']}; not read {out['notRead']}")
    for name, v in out["fields"].items():
        print(f"{name}: {v['agree']}/{v['n']} = {v['agreementPct']}% {v['wilson95']} kappa {v['kappa']}; both answered {v['bothAgree']}/{v['bothAnswered']} kappa {v['bothKappa']}")


if __name__ == "__main__":
    main()
