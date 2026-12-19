"""The rule that decides whether a file found by the handbook search counts for a (district, language) pair.

Same standard as the district crawl (pipeline/publish/publish.py counts_as_annual): the file must be OPENED, be in the pair's
language, be for a current school year (2026-27 or 2025-26), and be the annual notice, or a handbook that contains it.
A handbook counts only when the text itself shows the notice (containsNotice is True). Code decides; nothing here is AI.
"""
from __future__ import annotations

CURRENT_YEARS = ("2026-27", "2025-26")
ISO = {"Spanish": "es", "Chinese": "zh", "Hebrew": "he", "Vietnamese": "vi", "Korean": "ko", "Tagalog": "tl", "Russian": "ru", "Arabic": "ar"}


def where_found(doc: dict) -> str:
    """The evidence column: "district page", "handbook" or "school site"."""
    if doc.get("where") == "school":
        return "school site"
    return "handbook" if doc.get("kind") == "handbook" else "district page"


def judge(doc: dict, language: str) -> tuple[str, str]:
    """-> (status, why). status: "counts" | "near-miss" | "no". near-miss = in the language but not enough (old year, no notice inside, not opened)."""
    iso = ISO.get(language)
    in_language = iso in (doc.get("languages") or [])
    if not doc.get("fetched"):
        why = "blocked by robots.txt, not opened" if doc.get("robotsBlocked") else f"could not be opened ({doc.get('reason') or 'no reason given'})"
        return ("near-miss" if _link_names(doc, language) else "no", why)
    if not in_language:
        return "no", "not in this language"
    if doc.get("kind") not in ("annual-parent-rights", "handbook"):
        return "near-miss", f"in {language} but it is a {doc.get('kind') or 'different'} document"
    if doc.get("schoolYear") not in CURRENT_YEARS:
        return "near-miss", f"in {language} but the school year is {doc.get('schoolYear') or 'not stated'}"
    if doc["kind"] == "handbook" and doc.get("containsNotice") is not True:
        return "near-miss", f"a current {language} handbook, but the text does not show the parent-rights notice"
    return "counts", f"{language} {doc['kind'].replace('-', ' ')}, school year {doc['schoolYear']}"


def _link_names(doc: dict, language: str) -> bool:
    import re
    names = {"Spanish": r"spanish|\bspan\b|espa[nñ]ol", "Chinese": r"chinese|中文|mandarin|cantonese", "Hebrew": r"hebrew|עברית"}
    return bool(re.search(names.get(language, language), f"{doc.get('linkText', '')} {doc.get('url', '')}", re.I))
