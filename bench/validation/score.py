"""R2 step 5: score the validation study. Reads sample-r2.json (verdicts), the saved blind-reader answers, the scripted re-fetch of the
cited URLs and the re-fetch of the reader's own URLs. Writes data/validation/r2.csv (one row per pair) and data/validation/r2-summary.json
(counts + 95% Wilson ranges; the /research page reads this file). Does NOT change any verdict.

Agreement rule (reader answer vs published verdict):
  Found            YES = agree      NO = disagree     CANT_CHECK = unsettled
  Not found online NO  = agree      YES = disagree    CANT_CHECK = unsettled
  Can't tell       no precision: reported as what the reader found (YES / NO / could not check).
A reader YES has a basis:
  opened-verified  the reader read the file AND my script re-fetched its address (HTTP 200) with 2025-26 / 2026-27 in its text or address
  listed-only      a district page lists a file whose title gives the language and a current year, but robots.txt stops anyone opening it
                   (the script cannot re-fetch it). Counts as YES, always reported separately; it is the same kind of evidence a "link-only" Found has.
  unverified       the reader said "opened" but the script could not re-fetch it as a current notice -> scored "unsettled"
"""
import csv
import json
import math
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = Path.home() / "Hackathons/_data/fairnotice/bench/validation"
OUT = ROOT / "data" / "validation"
CURRENT = {"2025-26", "2026-27"}
ISO = {"Spanish": "es", "Chinese": "zh", "Vietnamese": "vi", "Korean": "ko", "Tagalog": "tl", "Filipino": "tl", "Russian": "ru",
       "Armenian": "hy", "Arabic": "ar", "Farsi": "fa", "Persian": "fa", "Punjabi": "pa", "Hmong": "hmn", "Khmer": "km", "Japanese": "ja",
       "Hindi": "hi", "Urdu": "ur", "Thai": "th", "Portuguese": "pt"}


def wilson(k, n, z=1.96):
    if n == 0:
        return None
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return [round(100 * (c - h), 1), round(100 * (c + h), 1)]


def year_ok(rec):
    return bool(CURRENT & set(rec.get("years") or []))


def main():
    sample = json.loads((HERE / "sample-r2.json").read_text())
    refetch = {}
    for r in json.loads((DATA / "refetch-r2.json").read_text())["results"]:
        refetch.setdefault(r["id"], []).append(r)
    verify = {r["id"]: r for r in json.loads((DATA / "reader-verify-r2.json").read_text())["results"]}
    followup = json.loads((HERE / "followup-r2.json").read_text())
    rows = []
    for it in sample["items"]:
        a = json.loads((DATA / "answers" / f"{it['id']}.json").read_text())
        ans = a.get("answer") if a.get("answer") in ("YES", "NO", "CANT_CHECK") else "CANT_CHECK"
        v = verify.get(it["id"])
        reader_ok = None
        basis = ""
        if ans == "YES":
            if a.get("evidence") == "listed-only":
                basis = "listed-only"
            elif v and v.get("status") == 200 and year_ok(v):
                basis = "opened-verified"
            else:
                basis = "unverified"
            reader_ok = basis != "unverified"
        rf = refetch.get(it["id"], [])
        iso = ISO.get(it["language"], "")
        # Scripted re-fetch of what the finding cites. Found: each cited notice file. Others: the district site only.
        if it["verdict"] == "Found":
            opened = [r for r in rf if r.get("status") == 200]
            confirms = [r for r in opened if year_ok(r) and iso in (r.get("langs") or [])]
            cited = ("confirmed" if confirms else "opened-but-not-confirmed" if opened else
                     "blocked-by-robots" if all(r.get("status") == "robots-blocked" for r in rf) and rf else "could-not-open")
        else:
            cited = "site-loads" if any(r.get("status") == 200 for r in rf) else "site-blocked-or-down"
        verdict = it["verdict"]
        if verdict == "Can't tell":
            agree, why = "n/a", {"YES": "reader found a current notice in this language", "NO": "reader found none",
                                 "CANT_CHECK": "reader could not settle it"}[ans]
        elif ans == "CANT_CHECK":
            agree, why = "unsettled", "reader could not check"
        elif ans == "YES" and not reader_ok:
            agree, why = "unsettled", "reader said it opened a file but the script could not re-fetch it as a current notice"
        elif (verdict == "Found") == (ans == "YES"):
            agree, why = "agree", "reader " + ("opened a current notice in this language" if ans == "YES" else "found no current notice in this language")
        else:
            agree = "disagree"
            why = "reader says nothing current in this language is posted" if verdict == "Found" else "reader found a current notice in this language"
        rows.append({
            "id": it["id"], "districtCds": it["districtCds"], "district": it["district"], "language": it["language"], "verdict": verdict,
            "evidenceBasis": it["evidenceBasis"] or "", "aiDependent": it["aiDependent"], "siteUrl": it["siteUrl"],
            "citedUrl": " | ".join(it["evidenceUrls"]), "citedRefetch": cited,
            "refetchStatus": ";".join(str(r.get("status")) for r in rf), "refetchYears": ";".join(sorted({y for r in rf for y in r.get("years", [])})),
            "refetchLangs": ";".join(sorted({y for r in rf for y in r.get("langs", [])})),
            "readerAnswer": ans, "readerUrl": a.get("url") or "", "readerYear": a.get("year") or "", "readerWhat": a.get("what") or "",
            "readerEvidence": a.get("evidence") or "", "readerPageLoads": a.get("pageLoadsUsed") or "",
            "readerBasis": basis, "agreement": agree, "why": why,
            "followUpClass": followup.get(it["id"], {}).get("class", ""), "followUp": followup.get(it["id"], {}).get("text", ""), "readerNotes": (a.get("notes") or "").replace("\n", " "),
        })
    OUT.mkdir(parents=True, exist_ok=True)
    with (OUT / "r2.csv").open("w", encoding="utf-8", newline="") as h:
        w = csv.DictWriter(h, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)

    def block(verdict):
        rs = [r for r in rows if r["verdict"] == verdict]
        c = Counter(r["agreement"] for r in rs)
        settled = c["agree"] + c["disagree"]
        basis = Counter(r["readerBasis"] for r in rs if r["agreement"] == "agree" and r["readerBasis"])
        opened_only = c["agree"] - basis["listed-only"]
        return {"pairs": len(rs), "agreeOpenedOrNone": opened_only, "agreeListedOnly": basis["listed-only"], "agree": c["agree"], "disagree": c["disagree"], "unsettled": c["unsettled"], "settled": settled,
                "precisionPct": round(100 * c["agree"] / settled, 1) if settled else None, "wilson95": wilson(c["agree"], settled),
                "precisionOpenedOnlyPct": round(100 * opened_only / (opened_only + c["disagree"]), 1) if opened_only + c["disagree"] else None,
                "wilson95OpenedOnly": wilson(opened_only, opened_only + c["disagree"]),
                "precisionIfUnsettledCountedWrongPct": round(100 * c["agree"] / len(rs), 1) if rs else None}

    ct = [r for r in rows if r["verdict"] == "Can't tell"]
    cc = Counter(r["readerAnswer"] for r in ct)
    ct_settled = cc["YES"] + cc["NO"]
    ct_yes_ok = sum(1 for r in ct if r["readerAnswer"] == "YES" and r["readerBasis"] != "unverified")
    ct_yes_opened = sum(1 for r in ct if r["readerAnswer"] == "YES" and r["readerBasis"] == "opened-verified")
    fr = [r for r in rows if r["verdict"] == "Found"]
    fc = Counter(r["citedRefetch"] for r in fr)
    summary = {
        "study": "R2 validation", "seed": sample["seed"], "drawnAt": sample["drawnAt"], "sample": len(rows), "quota": sample["quota"],
        "population": sample["population"], "reader": "claude haiku, one fresh headless session per pair, browses with bench/blind_browse.py only",
        "found": block("Found"), "notFound": block("Not found online"),
        "cantTell": {"pairs": len(ct), "readerYes": cc["YES"], "readerYesOpened": ct_yes_opened, "readerNo": cc["NO"], "readerCantCheck": cc["CANT_CHECK"],
                     "readerSettled": ct_settled, "hidPostedPct": round(100 * ct_yes_ok / ct_settled, 1) if ct_settled else None,
                     "hidPostedWilson95": wilson(ct_yes_ok, ct_settled)},
        "foundCitedRefetch": dict(fc),
        "foundByEvidence": {b: dict(Counter(r["agreement"] for r in fr if r["evidenceBasis"] == b)) for b in sorted({r["evidenceBasis"] for r in fr})},
        "notFoundSpanish": dict(Counter(r["agreement"] for r in rows if r["verdict"] == "Not found online" and r["language"] == "Spanish")),
        "disagreementReview": dict(Counter(r["followUpClass"] for r in rows if r["followUpClass"])),
        "readerAnswers": dict(Counter(r["readerAnswer"] for r in rows)),
    }
    (OUT / "r2-summary.json").write_text(json.dumps(summary, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps(summary, indent=1))


if __name__ == "__main__":
    main()
