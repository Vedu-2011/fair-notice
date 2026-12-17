"""Join candidates + classified docs per district; choose the current notice per language. Shared by validate and the statewide export."""
from __future__ import annotations
import json, hashlib, os, re
from .paths import ROOT
from . import ailabel, vera
from .classify import select, STRONG_NOTICE, HANDBOOK, UNIFORM, years_in_name
from .keywords import years_in, languages_in, squash
from .langid import NON_LATIN

CURRENT = ("2026-27", "2025-26")
RELEVANT = ("annual-parent-rights", "handbook", "uniform-complaint")

NOT_FAMILY = re.compile(r"substitute|employee|certificated|classified|staff\s+handbook|faculty|coaches|volunteer|athletic\s+handbook|new\s+teacher|teacher\s+handbook|board\s+policy\s+manual", re.I)
TINY_FORM = re.compile(r"signature|acknowledg|receipt|opt[\s-]?out|verification|permission|consent|authorization|\bform\b|firma|acuse", re.I)
RARE_MIN_SHARE = 0.30   # a rare Latin-script language must be this much of the text, or be named in the link / file name
KEEP_SECOND = {"es"}

def clean_row(r: dict) -> dict:
    """Post-filters on the classified row (no refetch): staff handbooks and one-page forms are not the family notice; noisy second languages are dropped."""
    head = " ".join([(r.get("link_text") or ""), r["url"].rsplit("/", 1)[-1], (r.get("first_text") or "")[:400]])
    if r.get("kind") in ("handbook", "annual-parent-rights") and not r.get("contains_notice") and NOT_FAMILY.search(head) and not re.search(r"parent|student|family|padres|estudiante", head, re.I):
        r["kind"] = "other"; r["kind_note"] = "staff/volunteer handbook"
    if r.get("kind") in ("handbook", "annual-parent-rights") and r.get("format") == "pdf" and 0 < (r.get("pages") or 0) <= 3 and TINY_FORM.search(head) and not r.get("strong_hits"):
        r["kind"] = "other"; r["kind_note"] = "short form"
    shares, prim, hints = r.get("lang_shares") or {}, r.get("lang_primary"), set(r.get("lang_hints") or [])
    keep = []
    for l in r.get("languages") or []:
        if l == prim or l in KEEP_SECOND or l in NON_LATIN or l in hints or shares.get(l, 0) >= RARE_MIN_SHARE: keep.append(l)
    if keep != (r.get("languages") or []): r["languages_dropped"] = [l for l in r["languages"] if l not in keep]; r["languages"] = keep
    return r

def robots_mode(mode: str | None = None) -> str:
    m = (mode or os.environ.get("ROBOTS_MODE", "honor")).strip().lower()
    if m not in ("honor", "all"): raise ValueError(f"ROBOTS_MODE must be honor or all, not {m!r}")
    return m

def link_only_row(r: dict, c: dict) -> dict:
    """A document whose fetch robots.txt disallowed. Only the evidence from allowed pages is used: the link text, the file name, the page the link was on.
    Nothing read from the file itself (text, language, year, PDF checks, AI labels) is kept."""
    link_text, url = c.get("link_text") or r.get("link_text") or "", r["url"]
    name = squash(url.rsplit("/", 1)[-1])
    title = f"{link_text} {name}"
    if UNIFORM.search(title): kind = "uniform-complaint"
    elif HANDBOOK.search(title): kind = "handbook"
    elif STRONG_NOTICE.search(title): kind = "annual-parent-rights"
    else: kind = "other"
    years = list(dict.fromkeys(years_in(link_text) + years_in_name(url) + list(c.get("year_hints") or [])))
    hints = list(c.get("lang_hints") or languages_in(link_text + " " + url))
    return dict(url=url, link_text=link_text, page_url=c.get("page_url", ""), kind=kind, format="pdf" if c.get("kind") == "pdf" else "html",
                fetched=True, school_year=years[0] if len(years) == 1 else None, year_source="link-text" if len(years) == 1 else "",
                lang_hints=hints, languages=hints if len(hints) == 1 else [], lang_primary=None, language_verdict="Can't tell",
                contains_notice=False, robots_skipped=True, robots_override=bool(r.get("robots_override")), robots_blocked=bool(r.get("robots_blocked")), fetched_at=r.get("fetched_at"))

def doc_row(url: str, labels: dict | None = None, mode: str | None = None, cand: dict | None = None):
    cp = ROOT / "docs_cache" / (hashlib.sha1(url.encode()).hexdigest() + ".json")
    if not cp.exists(): return None
    r = json.loads(cp.read_text())
    if robots_mode(mode) == "honor" and (r.get("robots_override") or r.get("robots_blocked")):
        return link_only_row(r, cand or {})
    r.setdefault("fetched_at", __import__("datetime").datetime.fromtimestamp(cp.stat().st_mtime).astimezone().isoformat())
    r = ailabel.apply(r, (labels or {}).get(url))
    y = r.get("school_year")   # the AI can propose a span like "2023-26"; only two years in a row are a school year
    if y and not (len(y) == 7 and y[4] == "-" and y[:4].isdigit() and y[5:].isdigit() and (int(y[:4]) + 1) % 100 == int(y[5:]) and 2000 <= int(y[:4]) <= 2026): r["school_year"] = None
    r = clean_row(r)
    if r.get("local_pdf") and r.get("pdf"):
        v = vera.load().get(r["local_pdf"])
        if v: r["pdf"] = {**r["pdf"], "verapdf": v}
    return r

def district_docs(cds: str, labels: dict | None = None, mode: str | None = None):
    p = ROOT / "candidates" / f"{cds}.json"
    if not p.exists(): return None, []
    d = json.loads(p.read_text())
    rows, seen = [], set()
    for c in select(d["candidates"]):
        if c["url"] in seen: continue
        seen.add(c["url"]); r = doc_row(c["url"], labels, mode, c)
        if r and r.get("fetched"): rows.append(r)
    return d, rows

def langs_of(r: dict) -> list[str]:
    if r.get("language_verdict") == "Can't tell": return []
    return r.get("languages") or []

def rank(r: dict, lang: str | None = None):
    """Lower is better: current year, then the doc whose main language is this one, then kind, then has-notice, then length."""
    y = r.get("school_year")
    return (CURRENT.index(y) if y in CURRENT else 9, 0 if lang is None or r.get("lang_primary") == lang else 1, 0 if r.get("kind") == "annual-parent-rights" else 1, 0 if r.get("contains_notice") else 1, -(r.get("pages") or 0))

def best_per_language(rows: list[dict]) -> dict[str, dict]:
    """Best current-year annual notice / handbook per language. Falls back to an older year only when no current one exists (flagged by its school_year)."""
    out: dict[str, dict] = {}
    for r in rows:
        if r.get("kind") not in ("annual-parent-rights", "handbook"): continue
        if r.get("kind") == "handbook" and not r.get("contains_notice") and r.get("format") == "pdf" and (r.get("pages") or 0) < 20: continue
        for l in langs_of(r):
            if l not in out or rank(r, l) < rank(out[l], l): out[l] = r
    return out
