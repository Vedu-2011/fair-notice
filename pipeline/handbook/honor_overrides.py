"""One-off fix for an already saved handbook-search.json: any file an older crawl downloaded although robots.txt said no
(robots_override) is turned into "blocked by robots.txt, not opened", the way search.py now does for new runs.

  python pipeline/handbook/honor_overrides.py <in handbook-search.json> <out handbook-search.json>
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from search import old_class  # noqa: E402


def fix_doc(doc: dict) -> dict:
    row = old_class(doc["url"])
    if not doc.get("fetched") or not row or not (row.get("robots_override") or row.get("robots_blocked")):
        return doc
    return {**doc, "fetched": False, "robotsBlocked": True, "kind": None, "containsNotice": False, "languages": [], "strongHits": 0, "firstText": ""}


def main(src: str, dst: str) -> None:
    data = json.loads(Path(src).read_text())
    changed = 0
    out = {}
    for cds14, v in data.items():
        docs = [fix_doc(d) for d in v["docs"]]
        changed += sum(1 for a, b in zip(v["docs"], docs) if a is not b)
        out[cds14] = {**v, "docs": docs}
    Path(dst).write_text(json.dumps(out, indent=1))
    print(f"{changed} file rows had been opened by an older crawl against robots.txt; now treated as blocked")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
