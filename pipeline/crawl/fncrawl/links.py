import re
from urllib.parse import urljoin, urlparse, urldefrag
from selectolax.lexbor import LexborHTMLParser as HTMLParser
from .keywords import BAD_RE, languages_in

BROKEN_SCHEME = re.compile(r"^https?://(?:%20|\s)+(https?):?/+", re.I)

def repair_href(href: str) -> str:
    """Fix a pasted-twice link: 'http://%20https//host/path' -> 'https://host/path'. Nothing else is guessed."""
    return BROKEN_SCHEME.sub(lambda m: f"{m.group(1).lower()}://", href.strip(), count=1)

def doc_tab(u: str) -> str:
    """The ?tab=... part of a Google Docs link. Tabs of one document are different pages."""
    m = re.search(r"[?&]tab=([\w.-]+)", u)
    return m.group(1) if m else ""

def norm_url(u: str) -> str:
    u, _ = urldefrag(repair_href(u))
    m = re.search(r"drive\.google\.com/(?:file/d/|open\?id=|uc\?[^#]*id=)([\w-]+)", u)
    if m: return f"https://drive.google.com/file/d/{m.group(1)}/view"
    m = re.search(r"docs\.google\.com/(document|presentation|spreadsheets)/d/([\w-]+)", u)
    if m:
        tab = doc_tab(u)
        return f"https://docs.google.com/{m.group(1)}/d/{m.group(2)}/edit" + (f"?tab={tab}" if tab else "")
    p = urlparse(u)
    return p._replace(netloc=p.netloc.lower(), path=re.sub(r"/{2,}", "/", p.path)).geturl().rstrip("/") if p.scheme in ("http", "https") else u

def reg_domain(host: str) -> str:
    parts = host.lower().split(":")[0].split(".")
    if len(parts) >= 3 and parts[-2] in ("k12", "co", "ca") and parts[-1] in ("us", "uk"):  # foo.k12.ca.us / foo.ca.us
        return ".".join(parts[-4:] if parts[-3] == "k12" else parts[-3:])
    return ".".join(parts[-2:])

def page_info(html: str):
    t = HTMLParser(html)
    title = (t.css_first("title").text() if t.css_first("title") else "").strip()
    h1 = " ".join(n.text().strip() for n in t.css("h1")[:2])
    return t, title, h1

TRAILING_LANG = re.compile(r"^[\s\u00a0]*[(\[]\s*([A-Za-z\u00f1\u00e1\u00e9\u00f3 ]{3,20}?)\s*[)\]]")

def trailing_language(n) -> str:
    """'<a>Annual Parent Notice</a> (Spanish)': the language sits in the text right AFTER the link. Keep it only
    when the bracketed word is a language name, so no other text leaks in."""
    nxt = n.next
    if nxt is None or nxt.tag != "-text": return ""
    m = TRAILING_LANG.match(nxt.text_content or "")
    return f" ({m.group(1)})" if m and languages_in(m.group(1)) else ""

def _link_of(n, base_url: str):
    a = n.attributes
    href = a.get("href") or a.get("src") or a.get("data") or ""
    if not href or BAD_RE.search(href) or href.startswith("#"): return None
    try: url = urljoin(base_url, repair_href(href))
    except ValueError: return None
    if urlparse(url).scheme not in ("http", "https"): return None
    text = " ".join(filter(None, [n.text(separator=" ").strip() if n.tag in ("a", "area") else "", a.get("title"), a.get("aria-label"), a.get("alt")]))
    for im in (n.css("img") if n.tag == "a" else []):
        text += " " + (im.attributes.get("alt") or "")
    if n.tag == "a": text += trailing_language(n)
    return url, re.sub(r"\s+", " ", text).strip()[:240]

LINK_SEL = "a[href], iframe[src], embed[src], object[data], area[href]"
LABEL_SEL = "h1, h2, h3, h4, h5, strong, b"
MAX_LABEL = 160

def _inside_link(n) -> bool:
    """A <b>/<strong> wrapped inside an <a> is that link's own text, not a heading for the links after it."""
    p = n.parent
    while p is not None:
        if p.tag == "a": return True
        p = p.parent
    return False

def extract_links_ctx(tree, base_url: str):
    """Like extract_links, but each item is (url, text, label): label = the nearest heading or bold text ABOVE the link in the page
    (a bold label that itself holds a link is a link, not a label). Document order, so 'English / Spanish' links under a label keep it."""
    out, seen, label = [], set(), ""
    for n in tree.css(f"{LINK_SEL}, {LABEL_SEL}"):
        if n.tag in ("h1", "h2", "h3", "h4", "h5", "strong", "b"):
            if n.css_first("a[href]") is not None or _inside_link(n): continue
            t = re.sub(r"\s+", " ", n.text(separator=" ")).strip()
            if t and len(t) <= MAX_LABEL: label = t
            continue
        got = _link_of(n, base_url)
        if not got: continue
        url, text = got
        key = (norm_url(url), text)
        if key in seen: continue
        seen.add(key); out.append((url, text, label))
    return out

def extract_links(tree, base_url: str):
    """Return list of (url, text). text = anchor text + title/aria-label + img alt."""
    return [(u, t) for u, t, _ in extract_links_ctx(tree, base_url)]
