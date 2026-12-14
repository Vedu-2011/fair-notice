"""How hard is a notice to read? Measured from the PDF we already downloaded (no new fetches).

pages, words        every document with a text layer
fkGrade             English only: Flesch-Kincaid grade (US school grade; textstat, pinned in requirements.txt)
fhScore             Spanish only: Fernandez-Huerta (0-100, higher = easier; textstat)
longSentencePct     share of sentences over 25 words (English and Spanish)
Other languages: pages + words only. No text layer (scan): grade and share are null, method says why.
A "sentence" is whatever ends in . ! or ?  -- bullet lists with no full stops count as one long sentence, so
long-sentence share is a little high for list-heavy documents (documented in docs/CRAWL.md).
"""
from __future__ import annotations
import json, re
from pathlib import Path
from .paths import ROOT

LONG_SENTENCE_WORDS = 25
MIN_WORDS = 100             # too little text for a grade to mean anything
CACHE = ROOT / "readability_cache"
METHOD = "textstat-0.7.13"
SENTENCE_END = re.compile(r"(?<=[.!?])\s+")
WORD = re.compile(r"[^\W\d_]+(?:['’-][^\W\d_]+)*", re.U)

def pdf_full_text(path: Path) -> tuple[str, int]:
    import pymupdf
    doc = pymupdf.open(path)
    try:
        pages = doc.page_count
        text = "\n".join(doc[i].get_text("text") for i in range(pages))
    finally:
        doc.close()
    return text, pages

def clean(text: str) -> str:
    text = re.sub(r"-\n(?=[a-záéíóúñü])", "", text)     # words hyphenated across a line break
    return re.sub(r"\s+", " ", text).strip()

def long_sentence_pct(text: str) -> float | None:
    sentences = [s for s in SENTENCE_END.split(text) if WORD.search(s)]
    if not sentences: return None
    long_ = sum(1 for s in sentences if len(WORD.findall(s)) > LONG_SENTENCE_WORDS)
    return round(100 * long_ / len(sentences), 1)

def measure_text(text: str, pages: int, language: str | None) -> dict:
    """language: English name as in the Notice contract ("English", "Spanish", ...) or None."""
    import textstat
    text = clean(text)
    words = len(WORD.findall(text))
    out = dict(pages=pages, words=words, fkGrade=None, fhScore=None, longSentencePct=None)
    if words < MIN_WORDS:
        out["method"] = "no text layer (scan or pictures of text)" if words == 0 else "too little text to grade"
        return out
    if language == "English":
        out["fkGrade"] = round(textstat.flesch_kincaid_grade(text), 1)
        out["longSentencePct"] = long_sentence_pct(text)
        out["method"] = f"{METHOD} flesch_kincaid_grade"
    elif language == "Spanish":
        textstat.set_lang("es")
        try: out["fhScore"] = round(textstat.fernandez_huerta(text), 1)
        finally: textstat.set_lang("en_US")
        out["longSentencePct"] = long_sentence_pct(text)
        out["method"] = f"{METHOD} fernandez_huerta"
    else:
        out["method"] = "pages and words only (language not measured)"
    return out

def readability_for(local_pdf: str | None, language: str | None) -> dict | None:
    """None when there is no file we opened. Results are cached by file name + language."""
    if not local_pdf: return None
    p = Path(local_pdf)
    if not p.exists(): return None
    CACHE.mkdir(parents=True, exist_ok=True)
    cp = CACHE / f"{p.stem}.{(language or 'none').lower()}.{METHOD}.{MIN_WORDS}-{LONG_SENTENCE_WORDS}.json"
    if cp.exists():
        try: return json.loads(cp.read_text())
        except ValueError: pass                      # truncated by an interrupted run: measure again
    try:
        text, pages = pdf_full_text(p)
        r = measure_text(text, pages, language)
    except Exception:
        return None                                   # an odd PDF must not stop the whole export
    tmp = cp.with_suffix(".tmp")
    tmp.write_text(json.dumps(r)); tmp.replace(cp)
    return r

def to_contract(r: dict | None) -> dict | None:
    """Drop null optional extras so the JSON matches lib/schema/notice.ts."""
    if r is None: return None
    return {k: v for k, v in r.items() if k != "fhScore" or v is not None}
