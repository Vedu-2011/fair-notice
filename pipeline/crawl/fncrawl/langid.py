"""Code-first language ID. lingua for most languages + script/word heuristics for Khmer & Hmong (not in lingua)."""
from __future__ import annotations
import re
from functools import lru_cache
from lingua import Language as L, LanguageDetectorBuilder

NAMES = {L.ENGLISH: "en", L.SPANISH: "es", L.CHINESE: "zh", L.VIETNAMESE: "vi", L.KOREAN: "ko", L.TAGALOG: "tl", L.RUSSIAN: "ru",
         L.ARMENIAN: "hy", L.ARABIC: "ar", L.PERSIAN: "fa", L.JAPANESE: "ja", L.PUNJABI: "pa", L.THAI: "th", L.HINDI: "hi", L.URDU: "ur",
         L.PORTUGUESE: "pt", L.SOMALI: "so", L.FRENCH: "fr", L.GERMAN: "de", L.BENGALI: "bn", L.TAMIL: "ta", L.TELUGU: "te", L.MALAY: "ms",
         L.INDONESIAN: "id", L.ITALIAN: "it", L.POLISH: "pl", L.UKRAINIAN: "uk", L.TURKISH: "tr", L.GUJARATI: "gu", L.MARATHI: "mr"}
HMONG_WORDS = re.compile(r"\b(hmoob|tsev\s+kawm|niam\s+txiv|menyuam|tub\s+ntxhais|ntawv|kawm\s+ntawv|thiab|rau\s+cov|lub\s+tsev|qhov\s+chaw)\b", re.I)
KHMER_RE = re.compile(r"[ក-៿]")

@lru_cache(1)
def _det():
    return LanguageDetectorBuilder.from_languages(*NAMES.keys()).build()

SCRIPTS = {"zh": re.compile(r"[一-鿿]"), "ko": re.compile(r"[가-힯ᄀ-ᇿ]"), "ru": re.compile(r"[Ѐ-ӿ]"), "hy": re.compile(r"[԰-֏]"),
           "pa": re.compile(r"[਀-੿]"), "ar": re.compile(r"[؀-ۿ]"), "ja": re.compile(r"[぀-ヿ]")}
SCRIPT_MIN = 0.03   # non-Latin text is dense: a translated section is often only 5-10% of the characters of a mixed-language book
NON_LATIN = {"zh", "ja", "ko", "ru", "uk", "hy", "ar", "fa", "ur", "pa", "th", "hi", "km", "bn", "ta", "te", "gu", "mr"}

def script_supplement(text: str, out: dict) -> None:
    """Add languages that lingua misses inside long mixed-language PDFs, by counting characters of each script."""
    n = max(1, len(re.sub(r"\s", "", text)))
    kana = len(SCRIPTS["ja"].findall(text)); han = len(SCRIPTS["zh"].findall(text))
    for iso, rx in SCRIPTS.items():
        if iso == "ja": continue
        c = han if iso == "zh" else len(rx.findall(text))
        if iso == "zh" and kana > 0.3 * han: continue
        if iso == "ar" and any(out.get(k, 0) > 0 for k in ("ar", "fa", "ur")): continue
        if c / n >= SCRIPT_MIN: out[iso] = max(out.get(iso, 0), c / n)
    if kana / n >= SCRIPT_MIN and kana > 0.3 * han: out["ja"] = max(out.get("ja", 0), kana / n)

def lang_shares(text: str) -> dict[str, float]:
    """Return {iso: share of characters}. Segment-level so bilingual documents show both."""
    text = re.sub(r"\s+", " ", text or "").strip()
    if len(text) < 40: return {}
    out: dict[str, float] = {}
    total = 0
    khmer = len(KHMER_RE.findall(text))
    if khmer > 0.2 * len(text): return {"km": 1.0}
    hm = len(HMONG_WORDS.findall(text))
    for r in _det().detect_multiple_languages_of(text[:24000]):
        n = r.end_index - r.start_index
        iso = NAMES.get(r.language, "other")
        out[iso] = out.get(iso, 0) + n; total += n
    if hm >= 8 and hm / max(1, len(text.split())) > 0.015:
        # Latin-script Hmong is often mis-ID'd as Tagalog/Vietnamese/Somali/Indonesian etc. Re-assign the "noise" languages.
        noise = sum(out.pop(k, 0) for k in ("tl", "vi", "so", "ms", "id", "other", "pt", "fr", "de", "it", "tr", "pl"))
        out["hmn"] = out.get("hmn", 0) + noise; total = total or 1
    if "pt" in out:
        # lingua often reads Spanish as Portuguese. Decide by marker words, not by lingua.
        es_marks = len(re.findall(r"ñ|¿|¡|\b(?:los|las|del|usted|ustedes|sus|para\s+los)\b|ciones?\b", text, re.I))
        pt_marks = len(re.findall(r"ã|õ|\b(?:não|você|vocês|são|dos|das|uma|seu|seus)\b|ções\b", text, re.I))
        if es_marks >= pt_marks: out["es"] = out.get("es", 0) + out.pop("pt")
    res = {k: v / total for k, v in out.items()} if total else {}
    script_supplement(text, res)
    return res

def primary_and_all(shares: dict[str, float], min_share=0.15):
    """All languages with a real share. Non-Latin scripts count from 3%."""
    if not shares: return None, []
    ranked = sorted(shares.items(), key=lambda kv: -kv[1])
    return ranked[0][0], [k for k, v in ranked if v >= (SCRIPT_MIN if k in NON_LATIN else min_share)]
