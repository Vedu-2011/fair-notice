import json, glob
from . import ailabel
rows = [json.load(open(p)) for p in glob.glob("docs_cache/*.json")]
# A file robots.txt said not to fetch is never sent to the AI.
rows = [r for r in rows if not (r.get("robots_override") or r.get("robots_blocked"))]
ailabel.label_all(rows, workers=8)
