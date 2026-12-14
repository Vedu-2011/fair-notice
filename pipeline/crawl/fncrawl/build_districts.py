"""Step 1a: districts.csv base from CDE enrollment (D / ALL charter / TA) + NCES CCD website field."""
import csv, sys
from .paths import ROOT, CDE_ENROLL, NCES_CSV

def load_enrollment():
    rows = {}
    with open(CDE_ENROLL, encoding="utf-8", errors="replace") as f:
        for r in csv.DictReader(f, delimiter="\t"):
            if r["AggregateLevel"] != "D" or r["ReportingCategory"] != "TA" or r["Charter"] != "ALL":
                continue
            cds = r["CountyCode"].zfill(2) + r["DistrictCode"].zfill(5)
            rows[cds] = dict(cds=cds, name=r["DistrictName"], county=r["CountyName"],
                             enrollment=int(r["TOTAL_ENR"] or 0))
    return rows

def load_nces():
    out = {}
    with open(NCES_CSV, encoding="latin-1") as f:
        for r in csv.DictReader(f):
            if r["ST"] != "CA":
                continue
            cds = r["ST_LEAID"].replace("CA-", "")
            w = r["WEBSITE"].strip()
            out[cds] = dict(website=w if w not in ("", "M", "N", "-", "–") else "", lea_type=r["LEA_TYPE_TEXT"],
                            nces_name=r["LEA_NAME"])
    return out

def main():
    enr, nces = load_enrollment(), load_nces()
    out = ROOT / "districts_base.csv"
    n = 0
    with open(out, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["cds", "name", "county", "enrollment", "nces_website", "lea_type"])
        for cds, d in sorted(enr.items(), key=lambda kv: -kv[1]["enrollment"]):
            nc = nces.get(cds, {})
            w.writerow([cds, d["name"], d["county"], d["enrollment"], nc.get("website", ""), nc.get("lea_type", "")])
            n += 1
    big = [d for d in enr.values() if d["enrollment"] >= 1000]
    with_site = [d for d in big if nces.get(d["cds"], {}).get("website")]
    print(f"districts={n} >=1000: {len(big)} with NCES site: {len(with_site)} ; no NCES row: {sum(1 for c in enr if c not in nces)}")

if __name__ == "__main__":
    main()
