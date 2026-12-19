"""Key PDF features per notice (expert advice, Dec 17-18: report a few plain features, not just PDF/UA pass/fail).

For each downloaded PDF this reads the FILE (never the web page) and records:
  tagged        has a tag tree (MarkInfo /Marked true AND /StructTreeRoot)         [same rule as pdfcheck.py]
  langSet/lang  document language set on the catalog (/Lang)                        [same rule as pdfcheck.py]
  titleSet      a document title is set (Info /Title or XMP dc:title)               [same rule as pdfcheck.py]
  hasText/textPagesPct  real text on >= 50% of up to 8 sampled pages                [same rule as pdfcheck.py]
  alt           pictures: Figure tags, how many have /Alt (or /ActualText), images drawn on pages
  structure     counts of headings, paragraphs, lists, tables (+ header cells), links in the tag tree

Run:  FN python pipeline/publish/pdf_features.py [crawl out dir]       (needs pikepdf + pymupdf: the crawl venv has both)
Writes <crawl>/pdf_features.json (cache keyed by notice id) and prints a summary.
"""
from __future__ import annotations

import json
import sys
import warnings
from collections import Counter
from pathlib import Path

warnings.filterwarnings("ignore")
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[0] / "crawl"))

DATA = Path.home() / "Hackathons" / "_data" / "fairnotice"
MAX_NODES = 200_000      # a tag tree bigger than this is cut off and marked "truncated"
MAX_IMAGE_PAGES = 60     # pages scanned for pictures (a notice is rarely longer)
HEADING_ROLES = {"H", "H1", "H2", "H3", "H4", "H5", "H6"}
ROLE_GROUPS = {"P": "paragraphs", "L": "lists", "Table": "tables", "TH": "tableHeaders", "Link": "links", "Figure": "figures"}


def _resolve_role(role, role_map):
    """Follow /RoleMap (custom tag name -> standard name) up to 10 hops."""
    for _ in range(10):
        mapped = role_map.get(role)
        if mapped is None or mapped == role:
            return role
        role = mapped
    return role


def walk_structure(pdf):
    """Counts of standard tags in the tag tree, plus Figure tags with and without /Alt. {} if untagged."""
    import pikepdf

    root = pdf.Root.get("/StructTreeRoot")
    if root is None:
        return None
    role_map = {}
    try:
        rm = root.get("/RoleMap")
        if rm is not None:
            role_map = {str(k)[1:]: str(v)[1:] for k, v in rm.items()}
    except Exception:
        role_map = {}
    counts = Counter()
    figures = figures_alt = 0
    seen, stack, nodes, truncated = set(), [root.get("/K")], 0, False
    while stack:
        node = stack.pop()
        if node is None:
            continue
        if isinstance(node, pikepdf.Array):
            stack.extend(list(node))
            continue
        if not isinstance(node, pikepdf.Dictionary):
            continue  # an integer = marked-content id
        if node.is_indirect:
            key = node.objgen
            if key in seen:
                continue
            seen.add(key)
        if "/S" not in node:
            if "/K" in node and node.get("/Type") != "/OBJR" and node.get("/Type") != "/MCR":
                stack.append(node.get("/K"))
            continue
        nodes += 1
        if nodes > MAX_NODES:
            truncated = True
            break
        role = _resolve_role(str(node["/S"])[1:], role_map)
        counts["elements"] += 1
        if role in HEADING_ROLES:
            counts["headings"] += 1
        elif role in ROLE_GROUPS:
            counts[ROLE_GROUPS[role]] += 1
        if role == "Figure":
            figures += 1
            # veraPDF rule 7.3-1 accepts "Alt" or "ActualText" as the replacement text for a figure
            if any(node.get(k) is not None and str(node.get(k)).strip() for k in ("/Alt", "/ActualText")):
                figures_alt += 1
        if "/K" in node:
            stack.append(node.get("/K"))
    return {"counts": counts, "figures": figures, "figuresWithAlt": figures_alt, "truncated": truncated}


def count_images(path):
    """Images drawn on the first MAX_IMAGE_PAGES pages (pymupdf)."""
    import pymupdf

    with pymupdf.open(path) as doc:
        return sum(len(doc[i].get_images(full=False)) for i in range(min(doc.page_count, MAX_IMAGE_PAGES)))


def alt_status(tagged, figures, with_alt, images):
    """Plain words for the picture check. Only the tag tree can hold alt text, so an untagged PDF with pictures has none."""
    if figures == 0 and images == 0:
        return "no-pictures"
    if figures == 0:
        return "pictures-untagged"      # pictures on the pages, no Figure tag for them (untagged file or marked decorative)
    if with_alt == figures:
        return "all"
    if with_alt == 0:
        return "none"
    return "some"


def features(path):
    """Feature record for one PDF file, or {"error": ...}. Re-uses the same rules as fncrawl/pdfcheck.py for the four basics."""
    from fncrawl.pdfcheck import pdf_facts
    import pikepdf

    basics = pdf_facts(Path(path))
    if not basics["readable"]:
        return {"error": basics["error"] or "cannot open"}
    tagged = bool(basics["tagged"])
    out = {
        "pages": basics["pages"], "tagged": tagged, "langSet": bool(basics["lang"]), "lang": basics["lang"],
        "titleSet": bool(basics["title"]), "hasText": bool(basics["has_text"]), "textPagesPct": basics["text_pages_pct"],
    }
    try:
        with pikepdf.open(path) as pdf:
            tree = walk_structure(pdf)  # also read a tag tree that is not marked "Marked true" (those still hold Figure tags)
    except Exception as exc:
        return {**out, "error": f"tag tree: {type(exc).__name__}"}
    try:
        images = count_images(path)
    except Exception:
        images = None
    if images is None and not (tree and tree["figures"]):
        return {**out, "error": "image count"}   # cannot tell "no pictures" from "could not look": publish nothing
    figures = tree["figures"] if tree else 0
    with_alt = tree["figuresWithAlt"] if tree else 0
    out["alt"] = {"status": alt_status(tagged, figures, with_alt, images or 0), "figures": figures,
                  "figuresWithAlt": with_alt, "images": images}
    c = tree["counts"] if tree else Counter()
    out["structure"] = {k: c.get(k, 0) for k in ("elements", "headings", "paragraphs", "lists", "tables", "tableHeaders", "links")}
    if tree and tree["truncated"]:
        out["structure"]["truncated"] = True
    return out


def local_pdfs(source_dir):
    """{notice id: local pdf path} for every opened PDF notice (robots-skipped documents were never downloaded)."""
    source_dir = Path(source_dir)
    extra = {}
    for line in (source_dir / "notices.extra.jsonl").read_text(encoding="utf-8").splitlines():
        if line.strip():
            row = json.loads(line)
            extra[row["id"]] = row
    out = {}
    for line in (source_dir / "notices.jsonl").read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        n = json.loads(line)
        x = extra.get(n["id"], {})
        if n["format"] == "pdf" and n.get("pdf") and not x.get("robotsOverride") and x.get("localPdf") and Path(x["localPdf"]).is_file():
            out[n["id"]] = x["localPdf"]
    return out


def collect(source_dir, cache_path, kinds=None, limit=None):
    """Compute features for each local PDF not yet in the cache. kinds: restrict to those notice kinds."""
    source_dir, cache_path = Path(source_dir), Path(cache_path)
    cache = json.loads(cache_path.read_text(encoding="utf-8")) if cache_path.is_file() else {}
    kind_of = {}
    for line in (source_dir / "notices.jsonl").read_text(encoding="utf-8").splitlines():
        if line.strip():
            n = json.loads(line)
            kind_of[n["id"]] = n["kind"]
    todo = [(i, p) for i, p in local_pdfs(source_dir).items() if i not in cache and (not kinds or kind_of[i] in kinds)]
    if limit:
        todo = todo[:limit]
    for count, (nid, path) in enumerate(todo, 1):
        cache[nid] = features(path)
        if count % 100 == 0 or count == len(todo):
            cache_path.write_text(json.dumps(cache), encoding="utf-8")
            print(f"features {count}/{len(todo)}", flush=True)
    cache_path.write_text(json.dumps(cache), encoding="utf-8")
    return cache


def publishable(rec):
    """The part of a feature record that is published (drops local-only error text; keeps it short and flat)."""
    if not rec or rec.get("error") or "alt" not in rec:
        return None
    keep = ("lang", "textPagesPct", "alt", "structure")
    return {k: rec[k] for k in keep}


BASICS = ("tagged", "hasText", "langSet", "titleSet")


def attach_features(notices, cache):
    """Put each cached record on its published notice (notice["pdf"]["features"]).
    A record is used only if its four basics equal the notice's own (same file as the one the crawl checked).
    Returns (attached, skipped_because_basics_differ)."""
    attached = skipped = 0
    for n in notices:
        pdf = n.get("pdf")
        rec = publishable(cache.get(n["id"]))
        if not pdf or not rec:
            continue
        if any(bool(cache[n["id"]][k]) != bool(pdf[k]) for k in BASICS):
            skipped += 1
            continue
        pdf["features"] = rec
        attached += 1
    return attached, skipped


def merge_into_published(data_dir, cache_path):
    """Add features to an already published notices.json without a full re-run (publish.py does the same on a full run)."""
    data_dir = Path(data_dir)
    notices = json.loads((data_dir / "notices.json").read_text(encoding="utf-8"))
    for n in notices:
        if n.get("pdf"):
            n["pdf"].pop("features", None)
    cache = json.loads(Path(cache_path).read_text(encoding="utf-8"))
    attached, skipped = attach_features(notices, cache)
    (data_dir / "notices.json").write_text(json.dumps(notices, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return {"attached": attached, "skippedBasicsDiffer": skipped, "pdfNotices": sum(1 for n in notices if n.get("pdf"))}


if __name__ == "__main__":
    # python pdf_features.py                 read the PDFs, fill the cache
    # python pdf_features.py merge [dir]     add the cache to public-data/<set>/notices.json
    if len(sys.argv) > 1 and sys.argv[1] == "merge":
        target = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE.parents[1] / "public-data" / "live"
        print(json.dumps(merge_into_published(target, DATA / "crawl" / "pdf_features.json")))
    else:
        src = Path(sys.argv[1]) if len(sys.argv) > 1 else DATA / "crawl" / "out-honor"
        cache = collect(src, src.parent / "pdf_features.json")
        print(json.dumps({"files": len(cache), "errors": sum(1 for r in cache.values() if r.get("error"))}))
