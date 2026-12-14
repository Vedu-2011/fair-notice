"""Step 1b: verify / find each district's website -> districts.csv (site_url, how_found, site_verified)."""
import asyncio, csv, re, sys, unicodedata
from collections import Counter
from urllib.parse import urlparse
from selectolax.lexbor import LexborHTMLParser as HTMLParser
from .fetch import Fetcher
from .paths import ROOT

STOP = set("unified school schools district districts elementary union joint high county office of education city community charter usd the and "
           "school's sd isd for a an in valley area".split())
SOCIAL = ("facebook.", "instagram.", "twitter.", "youtube.", "google.", "sites.google", "wixsite", "weebly", "blogspot")

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9 ]+", " ", s)

def core_tokens(name):
    t = [w for w in norm(name).split() if w not in STOP and len(w) > 1]
    return t or [w for w in norm(name).split() if w not in {'elementary', 'school', 'district', 'unified', 'schools', 'of'}] or norm(name).split()

def page_text(html):
    tree = HTMLParser(html)
    parts = []
    t = tree.css_first("title"); parts.append(t.text() if t else "")
    for sel in ("h1", "meta[property='og:site_name']", "meta[property='og:title']", "meta[name='description']"):
        for n in tree.css(sel)[:3]:
            parts.append(n.attributes.get("content") or n.text() or "")
    for tag in ("script", "style", "noscript"):
        for n in tree.css(tag): n.decompose()
    parts.append((tree.body.text(separator=" ") if tree.body else "")[:15000])
    return norm(" ".join(parts))

def name_match(name, county, html, final_url):
    toks = core_tokens(name)
    text = page_text(html) + " " + norm(urlparse(final_url).netloc.replace(".", " ").replace("-", " "))
    compact = text.replace(" ", "")
    hit = sum(1 for t in toks if t in text or t in compact)
    return hit / len(toks) >= 0.99 or (len(toks) >= 3 and hit / len(toks) >= 0.66)

def clean_url(u):
    u = u.strip()
    if not u: return ""
    if not re.match(r"https?://", u): u = "http://" + u
    return u

def reg_domain(host):
    host = host.lower().removeprefix("www.")
    return host

def school_domains():
    by = {}
    with open(ROOT / "src/directory/school_sites.csv") as f:
        for r in csv.DictReader(f):
            if not r["Website"] or r["Charter"] == "Yes": continue
            u = clean_url(r["Website"]); h = urlparse(u).netloc.lower()
            if not h or any(s in h for s in SOCIAL): continue
            parts = h.removeprefix("www.").split(".")
            by.setdefault(r["CDCode"], Counter())[".".join(parts[-3:]) if parts[-2:] in (["k12", "ca"],) or (len(parts) > 2 and parts[-2] in ("k12", "ca")) else ".".join(parts[-2:])] += 1
    return by

def guesses(name):
    toks = core_tokens(name)
    raw = [w for w in norm(name).split()]
    base = "".join(toks)
    first = toks[0] if toks else base
    ab = "".join(w[0] for w in toks)
    out = []
    kind = "usd" if "unified" in raw else "sd" if "elementary" in raw or "school" in raw else "uhsd" if "high" in raw else ""
    for b in dict.fromkeys([base, first]):
        for s in (kind, "usd", "sd", "schools", "k12", "", "unified"):
            for tld in ("org", "net", "us", "k12.ca.us", "com"):
                out.append(f"https://www.{b}{s}.{tld}")
    out += [f"https://www.{ab}.org", f"https://www.{ab}usd.org"]
    return list(dict.fromkeys(out))[:30]

async def check(f, cand, name, county):
    r = await f.get(cand, is_doc=False)
    if not r.ok or "html" not in r.content_type and r.content_type: return None, r.error or f"http {r.status}"
    html = r.text()
    if name_match(name, county, html, r.final_url): 
        p = urlparse(r.final_url); return f"{p.scheme}://{p.netloc}", ""
    return None, "name mismatch"

async def one(f, d, doms, sem):
    async with sem:
        name, cds = d["name"], d["cds"]
        tried = []
        cands = []
        if d["nces_website"]: cands.append((clean_url(d["nces_website"]), "nces_ccd_2425"))
        for dom, _ in doms.get(cds, Counter()).most_common(2):
            cands.append(("https://www." + dom, "school_directory_domain"))
            cands.append(("https://" + dom, "school_directory_domain"))
        seen = set()
        for u, how in cands:
            if u in seen: continue
            seen.add(u)
            site, err = await check(f, u, name, d["county"])
            tried.append(f"{u}:{err or 'ok'}")
            if site: return d | dict(site_url=site, how_found=how, site_verified="yes", note="; ".join(tried[:-1]))
        if int(d["enrollment"]) >= 300:   # name-guess list only for sizeable districts (each guess = 1 polite request)
            for u in guesses(name):
                if u in seen: continue
                seen.add(u)
                site, err = await check(f, u, name, d["county"])
                if site: return d | dict(site_url=site, how_found="name_guess", site_verified="yes", note="; ".join(tried))
        return d | dict(site_url="", how_found="", site_verified="no", note="; ".join(tried)[:300])

async def main():
    rows = list(csv.DictReader(open(ROOT / "districts_base.csv")))
    doms = school_domains()
    f = Fetcher(concurrency=40)
    sem = asyncio.Semaphore(40)
    res = await asyncio.gather(*[one(f, d, doms, sem) for d in rows])
    await f.close()
    with open(ROOT / "districts.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=["cds", "name", "county", "enrollment", "site_url", "how_found", "site_verified", "nces_website", "note"],
                           extrasaction="ignore")
        w.writeheader(); [w.writerow(r) for r in res]
    big = [r for r in res if int(r["enrollment"]) >= 1000]
    okb = [r for r in big if r["site_verified"] == "yes"]
    print(f"all {len(res)} verified {sum(r['site_verified']=='yes' for r in res)}; >=1000: {len(big)} verified {len(okb)} = {len(okb)/len(big):.1%}")
    print(Counter(r["how_found"] for r in res))

if __name__ == "__main__":
    asyncio.run(main())
