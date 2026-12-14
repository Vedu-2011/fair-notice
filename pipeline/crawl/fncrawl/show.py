import sys
from .pick import district_docs
from .ailabel import load_labels
L = load_labels()
for cds in sys.argv[1:]:
    d, rows = district_docs(cds, L)
    print("==", cds, d and d["name"], "pages", d and d["pages_fetched"], "cands", d and len(d["candidates"]), "classified", len(rows))
    for r in sorted(rows, key=lambda r: (r.get("kind") == "other", r.get("school_year") or "")):
        if r.get("kind") == "other" and "-a" not in sys.argv: continue
        print(f"  {r['format']:4s} {r['kind']:20s} {str(r.get('school_year')):8s} {','.join(r.get('languages') or []):8s} pg={r.get('pages')} tag={(r.get('pdf') or {}).get('tagged')} | {r['link_text'][:30]} | {r['url'][:100]}")
