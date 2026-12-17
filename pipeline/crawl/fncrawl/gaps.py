"""Crawler gap fixes (Dec 17): what a link means from the words AROUND it, in plain code.

  1. A "Translations" / "Other languages" link under a notice is followed, and the notice's words travel with it.
  2. A link that is only a language name ("Spanish") takes the words of the notice link or bold label right above it.
  3. A document link with no year in its text takes the school year of the heading above it (or the page's h1).
Everything here is a text rule on what the page already says. Nothing is fetched here; robots.txt is handled by the fetcher."""
from __future__ import annotations
import re
from .keywords import NOTICE_RE, is_doc_url, languages_in, link_scores, squash, years_in

TRANSLATION_RE = re.compile(r"translat|traducci|other\s+languages|languages?\s+available|available\s+(?:in\s+)?languages|in\s+other\s+languages|more\s+languages", re.I)
OPENS_RE = re.compile(r"\(?\s*opens?\s+in\s+(?:a\s+)?new\s+(?:window|tab)\s*\)?|\(?\s*pdf\s*\)?", re.I)
LANG_ONLY_MAX = 30
# a heading or bold label that introduces notices (wider than NOTICE_RE: 'Parent Notifications', 'First Day Packet')
LABEL_NOTICE_RE = re.compile(NOTICE_RE.pattern + r"|notif|packet|annual|parent\s+rights|forms?\s+(?:and|&)\s+notices", re.I)

def clean(text: str) -> str:
    return re.sub(r"\s+", " ", OPENS_RE.sub(" ", text or "")).strip(" -–—:|()")

def is_language_only(text: str) -> bool:
    """'Spanish', 'Español (opens in new window)', 'Chinese' - short, names a language, says nothing else about what it is."""
    t = clean(text)
    return bool(t) and len(t) <= LANG_ONLY_MAX and bool(languages_in(t)) and not NOTICE_RE.search(squash(t))

def is_translation_link(text: str) -> bool:
    return bool(TRANSLATION_RE.search(text or "")) and len(text or "") <= 80

def is_translation_label(text: str) -> bool:
    """A bold label such as 'Translations:' or 'Other languages' - it belongs to the notice above it, it does not start a new group."""
    return bool(text) and bool(TRANSLATION_RE.search(text)) and len(text) <= 40

def one_year(text: str) -> bool:
    return len(years_in(text or "")) == 1

def contextualize(items, h1: str = "", inherited: str = ""):
    """items = (url, text, label) in page order. Yields (url, text, lang_text, translation):
       text = link text with its context added (used for scoring, year, kind, and shown as the link title),
       lang_text = the link's own words (languages are read from these, never from the added context),
       translation = True when this is a Translations link that sits under a notice."""
    anchor = inherited if inherited and LABEL_NOTICE_RE.search(squash(inherited)) else ""   # the words of the link that led to this page
    first_anchor, last_label = bool(anchor), None
    for url, text, label in items:
        if label != last_label:
            last_label = label
            if label and LABEL_NOTICE_RE.search(squash(label)): anchor = label
            elif first_anchor or is_translation_label(label) or is_language_only(label): pass   # "Translations:" / a language name sits UNDER the notice: keep it
            else: anchor = ""
        notice = link_scores(text, url)[0]
        out, translation = text, False
        if is_language_only(text):
            if anchor: out = f"{anchor} ({clean(text)})"
        elif is_translation_link(text):
            if anchor: out, translation = f"{anchor} - {clean(text)}", True
        elif notice > 0: anchor = clean(text)
        else: anchor, first_anchor = "", False
        if is_doc_url(url): out = with_heading_year(out, url, label, h1)
        yield url, out, text, translation

# link titles that are a policy, a form or a schedule: they borrow the heading's YEAR only, never its notice words
POLICY_FORM_RE = re.compile(r"\b(policy|policies|acceptable\s+use|aup|form|forms|application|calendar|menu|schedule|agreement|permission|opt[- ]?out|contract|compact)\b", re.I)

def with_heading_year(text: str, url: str, label: str, h1: str = "") -> str:
    """No year in the link's own words: borrow the single school year of the heading above it (else the page's h1).
    A link that looks like a policy or form ("Acceptable Use Policy") gets only the year; any other link also keeps the heading's words."""
    if years_in(f"{text} {url}"): return text
    for head in (label, h1):
        if head and one_year(head):
            if POLICY_FORM_RE.search(text): return f"{text} - school year {years_in(head)[0]} (from the heading above)"[:240]
            return f"{text} - under \u201c{head}\u201d"[:240]
    return text
