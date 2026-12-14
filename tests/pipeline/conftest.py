import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
for sub in ("threshold", "publish"):
    sys.path.insert(0, str(ROOT / "pipeline" / sub))
