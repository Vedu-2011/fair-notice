"""Run the independent recount (scripts/recount-full.py, shares no code with pipeline/) against the published manifest."""
import importlib.util
import json
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[3]
RAW = Path.home() / "Hackathons" / "_data" / "fairnotice" / "raw" / "elsch25.txt"


@pytest.mark.skipif(not RAW.is_file(), reason="CDE raw files are not on this machine")
def test_every_full_mode_number_is_recounted():
    spec = importlib.util.spec_from_file_location("recount_full", ROOT / "scripts" / "recount-full.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    summary = json.loads((ROOT / "public-data" / "live" / "manifest.json").read_text())["summary"]
    bad, extra = mod.compare(mod.recount(), summary)
    assert not bad and not extra
