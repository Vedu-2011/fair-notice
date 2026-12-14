"""All data locations come from the environment, never from a hard-coded home folder.

FN_DATA_DIR  where the crawl keeps everything that must stay out of git (PDFs, caches, labels, outputs).
             Layout: $FN_DATA_DIR/crawl (html cache, candidates, docs_cache, outputs), $FN_DATA_DIR/pdfs.
FN_RESEARCH_DIR  optional, only for the one-off scripts that read the planner's research notes.
"""
import os
from pathlib import Path

DATA = Path(os.environ.get("FN_DATA_DIR", Path.home() / "Hackathons/_data/fairnotice")).expanduser().resolve()
ROOT = DATA / "crawl"
CACHE = ROOT / "cache"          # html pages
PDFS = DATA / "pdfs"            # downloaded pdfs (never git)
RESEARCH = Path(os.environ.get("FN_RESEARCH_DIR", Path.home() / "Hackathons/Hack4Service/_research")).expanduser()
CDE_ENROLL = RESEARCH / "cde/cdenroll2526.txt"
NCES_CSV = ROOT / "src/nces_dl/ccd_lea_029_2425_w_1a_073025.csv"
for p in (CACHE, PDFS):
    p.mkdir(parents=True, exist_ok=True)
