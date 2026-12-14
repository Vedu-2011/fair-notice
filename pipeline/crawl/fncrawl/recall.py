"""Quick recall check: are the hand-checked document URLs (district-evidence.md) among our candidates?"""
import json, re, csv
from urllib.parse import unquote
from .links import norm_url
from .paths import ROOT
from .paths import RESEARCH
EV = open(RESEARCH / "district-evidence.md").read()
MAP = {"Fremont": "0161176", "Torrance": "1965060", "San Francisco": "3868478", "Westminster": "3066746", "Garden Grove": "3066522", "Glendale": "1964568",
       "Alhambra": "1975713", "San Gabriel": "1975291", "Elk Grove": "3467314", "Yuba City": "5171464", "Los Angeles": "1964733", "Santa Ana": "3066670",
       "Salinas": "2766142", "Coachella": "3373676", "Oxnard": "5672538", "Greenfield": "1563503", "Hayward": "0161192", "Pajaro": "4469799", "Pasadena": "1964881", "Soledad": "2775440"}
def key(u):
    u = unquote(u); m = re.search(r"/d/([\w-]+)|[?&]id=([\w-]+)", u)
    if m: return m.group(1) or m.group(2)
    m = re.search(r"flippingbook\.com/view/(\d+)", u)
    if m: return m.group(1)
    return norm_url(u).split("#")[0].split("?")[0].lower()
for line in EV.splitlines():
    if not line.startswith("|") or line.startswith("| Group") or line.startswith("|---"): continue
    cells = [c.strip() for c in line.strip("|").split("|")]
    name = cells[1]; cds = next((v for k, v in MAP.items() if name.startswith(k)), None)
    if not cds: continue
    urls = re.findall(r"\]\((https?://[^)\s]+)\)", cells[2] + " " + cells[3])
    pth = ROOT / "candidates" / f"{cds}.json"
    cands = json.loads(pth.read_text())["candidates"] if pth.exists() else []
    ck = {key(c["url"]) for c in cands}
    hit = [(u, key(u) in ck) for u in urls]
    print(f"{name:28s} {sum(h for _, h in hit)}/{len(hit)} found; cands={len(cands)}")
    for u, h in hit:
        if not h: print("      MISS", u[:110])
