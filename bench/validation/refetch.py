"""R2 step 2: scripted re-fetch of the cited URLs (no AI). Found -> each cited notice URL. Not found / Can't tell -> the district site
(the only page the finding cites). Robots.txt honored, 1 request per second per host, 40 s timeout.
Records: HTTP status, content type, bytes, text length, school year strings in the text/URL, language shares (the crawler's own
detector, so this is NOT independent of the crawler: it only shows the file is still there and still reads the same).
Output: ~/Hackathons/_data/fairnotice/bench/validation/refetch-r2.json (raw) -> data/validation/ merged later."""
import json, re, sys, threading, time, urllib.robotparser
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlparse

import httpx
import pymupdf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / "pipeline" / "crawl"))
from fncrawl.langid import lang_shares, primary_and_all  # noqa: E402

UA = "FairNoticeResearch/0.1 (student project)"
OUT = Path.home() / "Hackathons/_data/fairnotice/bench/validation"
YEAR = re.compile(r"(20\d\d)\s*[-–/_ ]\s*(?:20)?(\d\d)\b")
_locks, _last, _robots = {}, {}, {}
_glock = threading.Lock()


def robots_ok(url):
    p = urlparse(url); host = p.netloc
    with _glock:
        rp = _robots.get(host)
    if rp is None:
        rp = urllib.robotparser.RobotFileParser()
        try:
            r = httpx.get(f"{p.scheme}://{host}/robots.txt", headers={"User-Agent": UA}, timeout=15, follow_redirects=True)
            lines = r.text.splitlines() if r.status_code == 200 else ([] if r.status_code < 500 else ["User-agent: *", "Disallow: /"])
        except Exception:
            lines = ["User-agent: *", "Disallow: /"]
        rp.parse(lines)
        with _glock:
            _robots[host] = rp
    return rp.can_fetch(UA, url)


def wait(host):
    with _glock:
        lock = _locks.setdefault(host, threading.Lock())
    with lock:
        gap = time.time() - _last.get(host, 0)
        if gap < 1.05:
            time.sleep(1.05 - gap)
        _last[host] = time.time()


def fetch(url):
    rec = {"url": url}
    host = urlparse(url).netloc
    if not robots_ok(url):
        return {**rec, "status": "robots-blocked"}
    wait(host)
    try:
        r = httpx.get(url, headers={"User-Agent": UA}, timeout=40, follow_redirects=True, verify=False)
    except Exception as e:
        return {**rec, "status": "error", "error": f"{type(e).__name__}: {str(e)[:120]}"}
    ctype = r.headers.get("content-type", "")
    rec.update(status=r.status_code, finalUrl=str(r.url), contentType=ctype[:60], bytes=len(r.content))
    text = ""
    try:
        if "pdf" in ctype or r.content[:4] == b"%PDF":
            doc = pymupdf.open(stream=r.content, filetype="pdf")
            rec["pages"] = len(doc)
            text = "\n".join(doc[i].get_text() for i in range(min(4, len(doc))))
        else:
            text = re.sub(r"<(script|style)[\s\S]*?</\1>|<[^>]+>", " ", r.text)
    except Exception as e:
        rec["parseError"] = f"{type(e).__name__}"
    text = re.sub(r"\s+", " ", text).strip()
    years = sorted({f"{a}-{b}" for a, b in YEAR.findall(text[:6000] + " " + url) if int(b) == (int(a) + 1) % 100})
    shares = lang_shares(text[:20000])
    rec.update(textChars=len(text), years=years, langs=primary_and_all(shares)[1], primaryLang=primary_and_all(shares)[0])
    return rec


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    sample = json.loads((HERE / "sample-r2.json").read_text())["items"]
    jobs = [(i["id"], u) for i in sample for u in (i["evidenceUrls"] if i["verdict"] == "Found" else [i["siteUrl"]]) if u]
    with ThreadPoolExecutor(12) as ex:
        res = list(ex.map(lambda j: {"id": j[0], **fetch(j[1])}, jobs))
    (OUT / "refetch-r2.json").write_text(json.dumps({"fetchedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "results": res}, indent=1, ensure_ascii=False))
    from collections import Counter
    print(len(res), Counter(str(r["status"]) for r in res))


if __name__ == "__main__":
    main()
