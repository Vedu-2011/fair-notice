"""Point the crawler at a throw-away data folder BEFORE it is imported, so tests never touch the real crawl data."""
import os, sys, tempfile
from pathlib import Path

TMP = tempfile.mkdtemp(prefix="fn-crawl-test-")
os.environ["FN_DATA_DIR"] = TMP
os.environ["FN_RESEARCH_DIR"] = TMP
os.environ.pop("ROBOTS_MODE", None)
os.environ.pop("FN_OUT_DIR", None)
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pipeline" / "crawl"))
