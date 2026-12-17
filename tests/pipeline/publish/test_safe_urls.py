# Bug hunt Dec 17: published file links must not hold raw spaces (55 notice URLs did).
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pipeline" / "threshold"))
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "pipeline" / "publish"))
import publish as p  # noqa: E402


def row(url):
    return {"id": "a1", "districtCds": "01000010000000", "kind": "annual-parent-rights", "languageClaimed": "English",
            "languageDetected": "English", "schoolYear": "2026-27", "url": url, "format": "html", "foundVia": "district-page",
            "checkedAt": "2026-12-12T10:00:00-08:00"}


def test_spaces_in_a_notice_url_are_percent_encoded():
    n = p.clean_notice(row("https://d.example/UCP/Williams UCP Form_Chinese.pdf"))
    assert n["url"] == "https://d.example/UCP/Williams%20UCP%20Form_Chinese.pdf"


def test_tabs_and_newlines_are_encoded_too():
    assert p.safe_url("https://d.example/a\tb\nc.pdf") == "https://d.example/a%09b%0Ac.pdf"


def test_already_encoded_urls_are_left_alone():
    u = "https://media.edlio.net/x?_=01.14%20Parents%20Rights.pdf"
    assert p.safe_url(u) == u
    assert p.safe_url(p.safe_url("https://d.example/a b.pdf")) == "https://d.example/a%20b.pdf"
