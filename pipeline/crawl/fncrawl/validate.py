"""Step 5: compare the crawl with the 20-district hand check (Hack4Service/_research/district-evidence.md + pdf-tag-checks.tsv)."""
from __future__ import annotations
import json, sys
from .pick import district_docs, best_per_language, CURRENT
from .ailabel import load_labels
from .names import LANG_NAMES
from .paths import ROOT

# (cds, name, [(lang, found?, year, tagged)]) — typed from district-evidence.md and pdf-tag-checks.tsv. found None = hand check said "Can't tell".
E = [
 ("0161176", "Fremont", [("en", False, None, None), ("zh", False, None, None), ("es", False, None, None)]),
 ("1965060", "Torrance", [("en", True, "2026-27", None), ("ja", True, "2026-27", True), ("ko", True, "2026-27", False), ("es", True, "2026-27", None)]),
 ("3868478", "San Francisco", [("en", True, "2026-27", None), ("zh", True, "2026-27", None), ("es", True, None, None), ("vi", True, None, None), ("tl", True, None, None), ("ar", True, None, None)]),
 ("3066746", "Westminster", [("en", True, "2026-27", None), ("vi", True, "2026-27", None), ("es", True, "2026-27", None)]),
 ("3066522", "Garden Grove", [("en", True, "2026-27", False), ("vi", True, "2026-27", True), ("ko", True, "2026-27", True), ("es", True, None, None)]),
 ("1964568", "Glendale", [("en", True, "2026-27", True), ("hy", True, "2026-27", True), ("ko", True, "2026-27", True), ("ru", True, "2026-27", True), ("es", True, None, None)]),
 ("1975713", "Alhambra", [("en", True, "2026-27", True), ("zh", True, "2026-27", True), ("es", True, "2026-27", True)]),
 ("1975291", "San Gabriel", [("en", True, "2026-27", True), ("zh", True, "2026-27", True), ("es", True, "2026-27", True)]),
 ("3467314", "Elk Grove", [("en", True, "2026-27", False), ("hmn", False, None, None), ("vi", False, None, None), ("es", True, "2026-27", False)]),
 ("5171464", "Yuba City", [("en", True, "2026-27", True), ("pa", True, None, False), ("es", True, None, None), ("fa", False, None, None)]),
 ("1964733", "Los Angeles", [("en", True, "2026-27", True), ("es", True, "2026-27", True)]),
 ("3066670", "Santa Ana", [("en", True, "2026-27", True), ("es", True, "2026-27", False)]),
 ("2766142", "Salinas City", [("en", True, "2026-27", True), ("es", True, "2026-27", True)]),
 ("3373676", "Coachella Valley", [("en", None, None, None), ("es", None, None, None)]),
 ("5672538", "Oxnard", [("en", True, "2026-27", False), ("es", True, "2026-27", False)]),
 ("1563503", "Greenfield Union", [("en", True, "2026-27", True), ("es", True, "2026-27", True)]),
 ("0161192", "Hayward", [("en", True, "2026-27", None), ("es", True, "2026-27", None)]),
 ("4469799", "Pajaro Valley", [("en", True, "2026-27", True), ("es", True, "2026-27", True)]),
 ("1964881", "Pasadena", [("en", True, "2025-26", True), ("es", True, "2026-27", False)]),
 ("2775440", "Soledad", [("en", True, "2026-27", True), ("es", True, "2026-27", True)]),
]
NOTES = json.loads((ROOT / "validate_notes.json").read_text()) if (ROOT / "validate_notes.json").exists() else {}

def crawl_cell(best: dict, lang: str):
    r = best.get(lang)
    if not r or r.get("school_year") not in CURRENT:
        return None if not r else dict(found=False, older=r)
    pdf = r.get("pdf") or {}
    loose = None
    if r.get("format") == "pdf" and r.get("local_pdf"):
        # The hand check called a PDF tagged when it has a /MarkInfo entry AND a structure tree, whatever /Marked says. Strict = /Marked true too.
        import pikepdf
        with pikepdf.open(r["local_pdf"]) as pk: loose = "/MarkInfo" in pk.Root and "/StructTreeRoot" in pk.Root
    return dict(found=True, year=r.get("school_year"), tagged=loose, tagged_strict=pdf.get("tagged") if r.get("format") == "pdf" and pdf else None, url=r["url"], kind=r.get("kind"), fmt=r.get("format"))

def judge(exp, c):
    _, found, year, tagged = exp
    if found is None: return ("agree" if not (c and c.get("found")) else "differ", "hand check said Can't tell; crawl "+("found a current doc" if c and c.get("found") else "found no current doc"))
    got = bool(c and c.get("found"))
    if got != found: return "differ", f"hand check {'found' if found else 'did not find'} it; crawl {'found' if got else 'did not find'} it"
    if not found: return "agree", "both found nothing current"
    parts = []
    if year and c["year"] != year: parts.append(f"year {year} vs {c['year']}")
    if tagged is not None and c["tagged"] is not None and c["tagged"] != tagged: parts.append(f"tagged {tagged} vs {c['tagged']}")
    return ("differ", "; ".join(parts)) if parts else ("agree", "")

def main():
    labels = load_labels(); lines = []; dist_ok = 0; cells = {"agree": 0, "differ": 0}; found_year_ok = 0
    detail = []
    for cds, name, exps in E:
        d, rows = district_docs(cds, labels); best = best_per_language(rows)
        res = []
        for exp in exps:
            c = crawl_cell(best, exp[0]); v, why = judge(exp, c)
            note = NOTES.get(f"{cds}:{exp[0]}", "")
            res.append((exp, c, v, why, note)); cells[v] += 1
        ok = all(v == "agree" for _, _, v, _, _ in res)
        # lenient: found/not-found + year only (tag mismatches don't count)
        len_ok = all(v == "agree" or (why and "tagged" in why and "year" not in why and "hand check" not in why) for _, _, v, why, _ in res)
        dist_ok += ok; found_year_ok += len_ok
        detail.append((cds, name, ok, len_ok, res))
    lines += ["# validate-20 — crawl vs hand check", "", f"Hand check = `Hack4Service/_research/district-evidence.md` + `pdf-tag-checks.tsv` (Dec 6). Crawl = this folder's code, run Dec 12.",
              "Tagged: the hand check counts a PDF as tagged when it has a `/MarkInfo` entry and a `/StructTreeRoot`. Some of those files say `/Marked false`. The table uses the hand-check rule so the cells compare; the strict value (`/Marked true` too) is shown when it differs. Final `notices.jsonl` uses the strict value.",
              "A cell is one (district, language). **agree** = same found/not-found, same school year (when the hand check gave one) and same tagged flag (when known).",
              f"", f"**Districts where every cell agrees: {dist_ok}/20** · districts agreeing on found + year (tag differences ignored): {found_year_ok}/20 · cells agree {cells['agree']} / differ {cells['differ']}.", ""]
    for cds, name, ok, len_ok, res in detail:
        lines += [f"## {name} ({cds}) — {'ALL AGREE' if ok else 'has differences'}", "", "| Language | Hand check | Crawl | Result | Why |", "|---|---|---|---|---|"]
        for exp, c, v, why, note in res:
            _, found, year, tagged = exp
            h = "Can't tell" if found is None else ("not found online" if not found else f"found {year or ''} tagged={tagged}")
            if c is None: cr = "nothing found"
            elif not c["found"]: cr = f"only older: {c['older'].get('school_year')}"
            else: cr = f"{c['year']} {c['fmt']} tagged={c['tagged']}" + (f" (strict {c['tagged_strict']})" if c['tagged'] != c['tagged_strict'] else "") + f" ({c['kind']})"
            lines.append(f"| {LANG_NAMES[exp[0]]} | {h} | {cr} | {v} | {(why + ' ' + note).strip()} |")
        lines.append("")
    (ROOT / "validate-20.md").write_text("\n".join(lines))
    print(f"all-cells-agree {dist_ok}/20; found+year {found_year_ok}/20; cells {cells}")

if __name__ == "__main__": main()
