"""Small first-page pictures of the counted notices, for the district page's "what a parent gets" view.

Reads public-data/<set>/notices.json, finds each counted PDF (annual notice or handbook, 2026-27 or 2025-26, opened)
in the crawler's cache (~/Hackathons/_data/fairnotice/pdfs/<h[:2]>/<h>.pdf, h = sha1(url)[:16]),
draws page 1 at THUMB_WIDTH pixels wide and saves public/thumbs/<notice id>.webp.
Writes public-data/<set>/thumbs.json: the sorted list of notice ids that have a picture.

The picture is small and lightly blurred on purpose: no name or phone number on it can be read.
Usage: python3 scripts/thumbs/make-thumbs.py [live]
"""
import hashlib
import io
import json
import sys
from pathlib import Path

import pymupdf as fitz
from PIL import Image, ImageFilter

THUMB_WIDTH = 180
QUALITY = 62
# A light blur so that even large type (a board member's name, an office phone) can't be read; the page shape stays.
BLUR = 1.1
YEARS = {"2026-27", "2025-26"}
ROOT = Path(__file__).resolve().parents[2]
CACHE = Path.home() / "Hackathons" / "_data" / "fairnotice" / "pdfs"


def counts(n: dict) -> bool:
    if n.get("checkSkipped") or n.get("format") != "pdf":
        return False
    kind_ok = n.get("kind") == "annual-parent-rights" or (n.get("kind") == "handbook" and n.get("containsNotice") is not False)
    return kind_ok and n.get("schoolYear") in YEARS


def cached(url: str) -> Path:
    h = hashlib.sha1(url.encode()).hexdigest()[:16]
    return CACHE / h[:2] / f"{h}.pdf"


def render(pdf: Path, out: Path) -> None:
    with fitz.open(pdf) as doc:
        page = doc[0]
        zoom = THUMB_WIDTH / page.rect.width
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
    img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    # Very tall first pages (scanned strips) are cut to a letter-shaped box so the layout stays even.
    max_h = round(THUMB_WIDTH * 11 / 8.5)
    if img.height > max_h:
        img = img.crop((0, 0, img.width, max_h))
    img = img.filter(ImageFilter.GaussianBlur(BLUR))
    img.save(out, "WEBP", quality=QUALITY, method=6)


def main() -> None:
    name = sys.argv[1] if len(sys.argv) > 1 else "live"
    data = ROOT / "public-data" / name
    out_dir = ROOT / "public" / "thumbs"
    out_dir.mkdir(parents=True, exist_ok=True)
    notices = json.loads((data / "notices.json").read_text())
    done, missing, failed = [], 0, 0
    for n in notices:
        if not counts(n):
            continue
        src = cached(n["url"])
        if not src.exists():
            missing += 1
            continue
        dst = out_dir / f"{n['id']}.webp"
        try:
            render(src, dst)
            done.append(n["id"])
        except Exception as e:  # a broken PDF just gets no picture; the page draws a plain page instead
            failed += 1
            print(f"skip {n['id']}: {e}", file=sys.stderr)
    (data / "thumbs.json").write_text(json.dumps(sorted(set(done))) + "\n")
    size = sum(p.stat().st_size for p in out_dir.glob("*.webp"))
    print(f"{len(set(done))} pictures, {missing} not in cache, {failed} failed, {size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
