"""Dec 17 re-crawl: only the districts that still have a "Not found online" or "Can't tell" pair, with the gap-fixed crawler.

  python -m fncrawl.regap plan  <findings.json>     # list the districts (cds, 7 digits)
  python -m fncrawl.regap run   <findings.json>     # crawl them into candidates_regap/ (cached pages cost nothing; 1 page/sec/host)
  python -m fncrawl.regap merge                     # candidates/<cds>.json <- new candidates; nothing the old file had is dropped

The old file is saved once in candidates_before_gapfix/, and `merge` always starts from that saved copy, so it can be rerun."""
from __future__ import annotations
import asyncio, csv, json, os, shutil, sys
from . import crawl
from .fetch import Fetcher
from .paths import ROOT

OUT_R = ROOT / os.environ.get("FN_REGAP_OUT", "candidates_regap")                    # a new job sets both, so older passes stay untouched
BACKUP = ROOT / os.environ.get("FN_REGAP_BACKUP", "candidates_before_gapfix")
OPEN_VERDICTS = ("Not found online", "Can't tell")

def districts_to_redo(findings: list[dict]) -> list[str]:
    return sorted({f["districtCds"][:7] for f in findings if f.get("verdict") in OPEN_VERDICTS})

def merge_candidates(old: list[dict], new: list[dict]) -> list[dict]:
    """New entry wins for a URL both have (it carries the richer link text / year). Old-only entries (browser, Drive listings) are kept."""
    by_url = {c["url"]: c for c in old}
    for c in new: by_url[c["url"]] = {**by_url.get(c["url"], {}), **c}
    return list(by_url.values())

async def run(cds_list: list[str]):
    OUT_R.mkdir(exist_ok=True)
    rows = {r["cds"]: r for r in csv.DictReader(open(ROOT / "districts.csv")) if r["site_verified"] == "yes"}
    todo = [rows[c] for c in cds_list if c in rows]
    crawl.OUT = OUT_R
    conc = int(os.environ.get("FN_CONC", "30"))
    f, sem = Fetcher(concurrency=conc), asyncio.Semaphore(conc)
    done = 0
    async def one(d):
        nonlocal done
        try: await crawl.crawl_district(f, d, sem)
        except Exception as e: print("crash", d["cds"], type(e).__name__, str(e)[:80], flush=True)
        done += 1
        if done % 25 == 0: print(done, "/", len(todo), flush=True)
    await asyncio.gather(*[one(d) for d in todo])
    await f.close()
    print("finished", len(todo))

def changed_urls(old: list[dict], new: list[dict]) -> list[str]:
    """URLs the old file had under other link text: their saved classification was made from the old words and must be redone."""
    was = {c["url"]: c.get("link_text", "") for c in old}
    return [c["url"] for c in new if c["url"] in was and was[c["url"]] != c.get("link_text", "")]

def invalidate(urls: list[str]) -> int:
    """Move those documents' saved classification (docs_cache) to docs_cache_before_gapfix/ so `classify` redoes them. Nothing is deleted;
    the downloaded files and cached pages stay, so redoing costs no new download."""
    import hashlib
    docs, keep = ROOT / "docs_cache", ROOT / "docs_cache_before_gapfix"; keep.mkdir(exist_ok=True); n = 0
    for u in urls:
        p = docs / (hashlib.sha1(u.encode()).hexdigest() + ".json")
        if p.exists():
            if not (keep / p.name).exists(): shutil.copy2(p, keep / p.name)
            p.unlink(); n += 1
    return n

def merge() -> dict:
    BACKUP.mkdir(exist_ok=True); stats = dict(districts=0, candidates_before=0, candidates_after=0); redo: list[str] = []
    for p in sorted(OUT_R.glob("*.json")):
        old_p = ROOT / "candidates" / p.name
        if not old_p.exists(): continue
        bk = BACKUP / p.name
        if not bk.exists(): shutil.copy2(old_p, bk)
        base, new = json.loads(bk.read_text()), json.loads(p.read_text())
        if new.get("error") and not new.get("candidates"): continue            # a crawl that failed adds nothing
        out = dict(base)
        out["candidates"] = merge_candidates(base["candidates"], new["candidates"])
        out["pages_fetched"] = max(base.get("pages_fetched", 0), new.get("pages_fetched", 0))
        out["visited"] = new.get("visited") or base.get("visited", [])
        if new.get("health"): out["health"] = new["health"]
        redo += changed_urls(base["candidates"], new["candidates"])
        old_p.write_text(json.dumps(out))
        stats["districts"] += 1; stats["candidates_before"] += len(base["candidates"]); stats["candidates_after"] += len(out["candidates"])
    stats["link_text_changed"] = len(redo); stats["classifications_redone"] = invalidate(redo)
    return stats

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "merge": print(merge()); sys.exit()
    todo = districts_to_redo(json.load(open(sys.argv[2])))
    if cmd == "plan": print(len(todo)); print("\n".join(todo))
    elif cmd == "run": asyncio.run(run(todo))
    else: print(__doc__)
