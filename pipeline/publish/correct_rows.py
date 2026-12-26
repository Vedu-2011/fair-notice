"""Put right single answers in an already published data set, then recount the manifest from the files.

publish.py needs the whole crawl. This script exists so a wrong answer can be fixed without a full re-run (which would also
pull in a crawl that changed since). It adds the notices named in the corrections file, asks publish.py's own make_finding()
for the new answer, and recounts with publish.py's own summarize(). Safe to run twice.

Usage: python pipeline/publish/correct_rows.py [corrections file] [data dir]
       python pipeline/publish/correct_rows.py --recount-only [data dir]   (prints any summary number the files do not back)
"""
import hashlib
import json
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publish import HERE, ROOT, flatten, make_finding, summarize  # noqa: E402

LIVE = ROOT / "public-data" / "live"
# Counted from the raw crawl or the raw state files, which the published files do not hold. A correction never changes them.
ENGINE_KEYS = ("schoolPairsStatewide", "districtsStatewide", "schoolPairsInUncrawledDistricts", "districtsNotCrawled")


def read(data_dir, name):
    return json.loads((Path(data_dir) / f"{name}.json").read_text(encoding="utf-8"))


def write(data_dir, name, body):
    (Path(data_dir) / f"{name}.json").write_text(json.dumps(body, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def notice_id(cds, url):
    """Same id the crawler's export gives a notice: the 7-digit district code and the link."""
    return hashlib.sha1(f"{cds[:7]}|{url}".encode()).hexdigest()[:16]


def recount(manifest, notices, findings, data_dir, added=""):
    """Every summary number from the files. A number that moved names the corrections file next to its old source."""
    districts = {d["cds"]: d for d in read(data_dir, "districts")}
    old = manifest["summary"]
    detail = summarize(districts, notices, findings, read(data_dir, "language-needs"), True, manifest["sources"],
                       old["pdfChecksDroppedForRobots"], old["schoolLanguageRowsWithSuppressedCounts"],
                       {k: old[k] for k in ENGINE_KEYS}, read(data_dir, "pdfua-rules"))
    # Keep the published key order, so a correction shows up as changed numbers only.
    order = list(manifest["summarySources"])
    detail = {k: detail[k] for k in sorted(detail, key=lambda k: order.index(k) if k in order else len(order))}
    for key, item in detail.items():
        was = manifest["summarySources"].get(key)
        if was and was["value"] == item["value"]:
            item["source"] = was["source"]
        elif added:
            item["source"] = f"{item['source']} + {added}"
    return flatten(detail), detail


def correct(corrections, data_dir, now=None):
    manifest, notices, findings = (read(data_dir, n) for n in ("manifest", "notices", "findings"))
    ids = {n["id"] for n in notices}
    mine = {notice_id(r["notice"]["districtCds"], r["notice"]["url"]) for r in corrections["notices"]}
    for row in corrections["notices"]:
        n = {"id": notice_id(row["notice"]["districtCds"], row["notice"]["url"]), **row["notice"]}
        if n["id"] in ids:
            continue
        last = max(i for i, x in enumerate(notices) if x["districtCds"] == n["districtCds"])
        notices.insert(last + 1, n)
        ids.add(n["id"])
    for a in corrections["answers"]:
        i = next(i for i, f in enumerate(findings) if f["districtCds"] == a["districtCds"] and f["language"] == a["language"])
        if findings[i]["verdict"] not in (a["was"], "Found"):
            raise ValueError(f"{a['districtCds']} {a['language']} is {findings[i]['verdict']}, not {a['was']}")
        f = make_finding(a["districtCds"], a["language"], None, [n for n in notices if n["districtCds"] == a["districtCds"]])
        if f["verdict"] != "Found":
            raise ValueError(f"{a['districtCds']} {a['language']} did not come out as Found")
        # The hand-written reason is only true while these files are the only proof. If a later crawl found its own copy,
        # keep the reason made from the files, and leave the AI mark that crawl gave the answer.
        if {e.get("noticeId") for e in f["evidence"]} <= mine:
            findings[i] = {**f, "reason": a.get("reason", f["reason"]), "aiDependent": False}
        else:
            findings[i] = {**f, "aiDependent": findings[i].get("aiDependent", False)}
    if corrections["source"] not in manifest["sources"]:
        manifest["sources"].append(corrections["source"])
        manifest["publishedAt"] = now or datetime.now().astimezone().isoformat(timespec="seconds")
    # checkedTo stays: it says when the crawler last read every site, and only these links were opened again.
    manifest["summary"], manifest["summarySources"] = recount(manifest, notices, findings, data_dir, corrections["source"]["file"])
    for name, body in (("notices", notices), ("findings", findings), ("manifest", manifest)):
        write(data_dir, name, body)
    return manifest


def unbacked(data_dir):
    manifest = read(data_dir, "manifest")
    flat, _ = recount(manifest, read(data_dir, "notices"), read(data_dir, "findings"), data_dir)
    old = manifest["summary"]
    return {k: (old.get(k), flat.get(k)) for k in {*old, *flat} if old.get(k) != flat.get(k)}


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--recount-only"]:
        diff = unbacked(args[1] if len(args) > 1 else LIVE)
        print("every summary number matches the files" if not diff else diff)
        sys.exit(1 if diff else 0)
    source = Path(args[0]) if args else HERE / "corrections-dec25.json"
    m = correct(json.loads(source.read_text(encoding="utf-8")), args[1] if len(args) > 1 else LIVE)
    print({k: m["summary"][k] for k in ("found", "notFoundOnline", "cantTell", "pairsRequired")})
