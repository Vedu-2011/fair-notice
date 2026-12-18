"""Add the three plain-check counts to an already published manifest, counted from its own notices.json.

publish.py writes these keys on every full run. This script exists so a published data set can gain them without a full
re-run (which would also pull in a crawl that changed since). Usage: python pipeline/publish/add_plain_checks.py [data dir]
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from publish import ROOT, plain_check_counts  # noqa: E402


def add(data_dir):
    data_dir = Path(data_dir)
    manifest = json.loads((data_dir / "manifest.json").read_text(encoding="utf-8"))
    notices = json.loads((data_dir / "notices.json").read_text(encoding="utf-8"))
    rpdfs = [n["pdf"] for n in notices if n["kind"] == "annual-parent-rights" and n["pdf"]]
    source = manifest["summarySources"]["heroPdfsTagged"]["source"]
    counts = plain_check_counts(rpdfs, source)
    manifest["summary"].update({k: v["value"] for k, v in counts.items()})
    manifest["summarySources"].update(counts)
    (data_dir / "manifest.json").write_text(json.dumps(manifest, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return {k: v["value"] for k, v in counts.items()}


if __name__ == "__main__":
    print(add(sys.argv[1] if len(sys.argv) > 1 else ROOT / "public-data" / "live"))
