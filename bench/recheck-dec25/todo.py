"""List the blind checks still to run, in the shuffled order fixed on Dec 25 (seed 20261225). Prints no answers."""
import json
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
pairs = json.loads((HERE / "prompts-input.json").read_text())
order = [(p, c) for p in pairs for c in "ab" if not (p["id"] in ("R01", "R02") and c == "a")]
random.Random(20261225).shuffle(order)
for p, c in order:
    if not (HERE / "answers" / f"{p['id']}-{c}.json").exists():
        print(p["id"], c, "|", p["district"], "|", p["siteUrl"], "|", p["language"])
