"""Pull school-level websites (CDE school directory via data.ca.gov ArcGIS layer) -> src/directory/school_sites.csv"""
import csv, json, urllib.request, urllib.parse
from .paths import ROOT
BASE = "https://services3.arcgis.com/fdvHcZVgB2QSRNkL/arcgis/rest/services/SchoolSites2526/FeatureServer/0/query"
UA = "FairNoticeResearch/0.1 (student project)"
def main():
    out, offset = [], 0
    while True:
        q = urllib.parse.urlencode(dict(where="1=1", outFields="CDCode,CDSCode,SchoolName,Website,Status,Charter", returnGeometry="false",
                                        f="json", resultOffset=offset, resultRecordCount=2000, orderByFields="OBJECTID"))
        req = urllib.request.Request(BASE + "?" + q, headers={"User-Agent": UA})
        d = json.load(urllib.request.urlopen(req, timeout=60))
        feats = d.get("features", [])
        out += [f["attributes"] for f in feats]
        if not feats or not d.get("exceededTransferLimit"): break
        offset += len(feats)
    p = ROOT / "src/directory/school_sites.csv"
    with open(p, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["CDCode", "CDSCode", "SchoolName", "Website", "Status", "Charter"]); w.writeheader()
        for r in out: w.writerow({k: r.get(k) or "" for k in w.fieldnames})
    print(len(out), "schools;", sum(1 for r in out if r.get("Website")), "with website")
main()
