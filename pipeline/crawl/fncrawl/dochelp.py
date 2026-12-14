"""Download a candidate and pull the text we need to classify it."""
from __future__ import annotations
import re, hashlib
from pathlib import Path
import pymupdf
from .fetch import Fetcher, gdrive_direct
import os
from .paths import PDFS

def sniff(b: bytes) -> str:
    h = b[:2048].lstrip()
    if h.startswith(b"%PDF"): return "pdf"
    if h[:4] == b"PK\x03\x04": return "office"
    if h[:8] == b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1": return "office"
    if re.match(rb"<!doctype html|<html|<\?xml", h[:100], re.I) or b"<html" in h.lower(): return "html"
    return "other"

def drive_confirm_url(html: str, base: str) -> str | None:
    m = re.search(r'href="(/uc\?export=download[^"]+)"', html) or re.search(r'action="(https://drive\.usercontent\.google\.com/download[^"]*)"', html)
    if m:
        u = m.group(1).replace("&amp;", "&")
        if u.startswith("/"): u = "https://drive.google.com" + u
        return u
    m = re.search(r'name="id" value="([^"]+)"', html)
    c = re.search(r'name="confirm" value="([^"]+)"', html)
    if m and c: return f"https://drive.usercontent.google.com/download?id={m.group(1)}&export=download&confirm={c.group(1)}"
    return None

async def fetch_doc(f: Fetcher, url: str):
    """Returns (Resp, kind) with kind in pdf/office/html/other/missing. Follows one Google Drive confirm page."""
    r = await f.get(url, is_doc=True)
    if not r.ok: return r, "missing"
    k = sniff(r.path.read_bytes()[:4096])
    if k == "html" and "drive.google" in url:
        cu = drive_confirm_url(r.text(), r.final_url)
        if cu:
            r2 = await f.get(cu, is_doc=True)
            if r2.ok: return r2, sniff(r2.path.read_bytes()[:4096])
    return r, k

def pdf_text(path: Path, pages=(0, 1, 2), maxchars=6000):
    try:
        doc = pymupdf.open(path)
    except Exception as e:
        return "", 0, f"{type(e).__name__}"
    n = doc.page_count
    parts = []
    for i in pages:
        if i < n: parts.append(doc[i].get_text("text"))
    # sample some later pages for language mix (bilingual books)
    extra = []
    if n > 6:
        # long books are often several languages back to back: sample 12 pages spread over the whole file
        for i in sorted({int(k * (n - 1) / 11) for k in range(12)}):
            extra.append(doc[i].get_text("text")[:1200])
    doc.close()
    return "\n".join(parts)[:maxchars], n, "\n".join(extra)

def save_pdf(path: Path, url: str) -> Path:
    h = hashlib.sha1(url.encode()).hexdigest()[:16]
    dst = PDFS / h[:2] / f"{h}.pdf"
    if not dst.exists():
        dst.parent.mkdir(parents=True, exist_ok=True)
        try: os.link(path, dst)          # same disk: a hard link costs no extra space
        except OSError: dst.write_bytes(path.read_bytes())
    return dst
