"""Step 4: screen-reader basics for a PDF, from the file bytes (never from the web page).
tagged       = /MarkInfo /Marked true AND a /StructTreeRoot
has_text     = real text on >=50% of sampled pages (False = scan / pictures of text)
lang         = /Lang on the catalog (None if missing)
title        = Info /Title or XMP title (None if missing)
"""
from __future__ import annotations
import re, warnings
from pathlib import Path
import pikepdf
warnings.filterwarnings("ignore")

def pdf_facts(path: Path) -> dict:
    out = dict(readable=False, error="", pages=0, tagged=None, mark_info=None, struct_tree=None, has_text=None, text_pages_pct=None,
               lang=None, title=None, encrypted=False)
    try:
        pdf = pikepdf.open(path)
    except pikepdf.PasswordError:
        out.update(error="password-protected", encrypted=True); return out
    except Exception as e:
        out["error"] = f"cannot open: {type(e).__name__}"; return out
    with pdf:
        root = pdf.Root
        out["readable"] = True
        out["pages"] = len(pdf.pages)
        mi = root.get("/MarkInfo")
        out["mark_info_present"] = mi is not None
        out["mark_info"] = bool(mi is not None and bool(mi.get("/Marked", False)))
        out["struct_tree"] = "/StructTreeRoot" in root
        out["tagged"] = out["mark_info"] and out["struct_tree"]
        lang = root.get("/Lang")
        out["lang"] = str(lang).strip() or None if lang is not None else None
        title = None
        try:
            t = pdf.docinfo.get("/Title")
            title = str(t).strip() if t is not None else None
        except Exception: pass
        if not title:
            try:
                with pdf.open_metadata() as m:
                    title = (m.get("dc:title") or "").strip() or None
            except Exception: pass
        out["title"] = title or None
        out["display_doc_title"] = bool(root.get("/ViewerPreferences", {}).get("/DisplayDocTitle", False)) if "/ViewerPreferences" in root else False
    # text layer via pymupdf on up to 8 evenly spaced pages
    try:
        import pymupdf
        doc = pymupdf.open(path)
        n = doc.page_count
        idx = sorted({int(i * (n - 1) / 7) for i in range(8)}) if n > 8 else range(n)
        hits = sum(1 for i in idx if len(doc[i].get_text("text").strip()) >= 30)
        out["text_pages_pct"] = round(100 * hits / max(1, len(list(idx))))
        out["has_text"] = out["text_pages_pct"] >= 50
        doc.close()
    except Exception as e:
        out["error"] = (out["error"] + f" text-check failed: {type(e).__name__}").strip()
    return out
