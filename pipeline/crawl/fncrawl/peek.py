import json, sys, glob
from .paths import ROOT
from .classify import select
cds_list = open(ROOT / sys.argv[1][1:]).read().split() if len(sys.argv) > 1 else None
import hashlib
for p in sorted((ROOT / "candidates").glob("*.json")):
    d = json.loads(p.read_text())
    if cds_list and d["cds"] not in cds_list: continue
    print("==", d["cds"], d["name"])
    for c in select(d["candidates"]):
        cp = ROOT / "docs_cache" / (hashlib.sha1(c["url"].encode()).hexdigest() + ".json")
        r = json.loads(cp.read_text()) if cp.exists() else {}
        pdf = r.get("pdf") or {}
        print(f"  {r.get('format','?'):4s} {str(r.get('kind','')):20s} {str(r.get('school_year')):8s} {str(r.get('languages')):12s} tag={pdf.get('tagged')} txt={pdf.get('has_text')} pg={r.get('pages')} {r.get('reason','')[:25]} | {c['link_text'][:38]}")
