"""R2 step 4: for every blind-reader YES, re-fetch the address the reader gave (scripted, no AI) and record whether it loads, what years
and languages its text shows. Protects against a reader naming a file it did not really find. Output: .../validation/reader-verify-r2.json"""
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from refetch import fetch, OUT  # noqa: E402

ANS = OUT / "answers"


def main():
    res = []
    for f in sorted(ANS.glob("V*.json")):
        a = json.loads(f.read_text())
        if a.get("answer") == "YES" and a.get("url"):
            res.append({"id": a["id"], **fetch(a["url"])})
    (OUT / "reader-verify-r2.json").write_text(json.dumps({"fetchedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "results": res}, indent=1, ensure_ascii=False))
    print(len(res), "reader URLs re-fetched")


if __name__ == "__main__":
    main()
