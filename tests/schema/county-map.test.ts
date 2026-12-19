import { describe, expect, it, vi } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { languageTables } = await import("@/lib/data/languages");
const { countyShares, countyId, stepFor, SHARE_STEPS } = await import("@/lib/data/county-map");
const { CA_COUNTY_PATHS } = await import("@/lib/data/ca-county-paths");

const row = (county: string, found: number, pairs: number) => ({
  county,
  districts: 3,
  districtsOwing: pairs > 0 ? 1 : 0,
  pairs,
  counts: { Found: found, "Not found online": pairs - found, "Can't tell": 0, notChecked: 0 },
});

describe("county map shading", () => {
  it("puts every whole percent in exactly one step", () => {
    for (let p = 0; p <= 100; p++) {
      const hits = SHARE_STEPS.filter((s) => p >= s.min && p <= s.max);
      expect(hits, `percent ${p}`).toHaveLength(1);
      expect(stepFor(p)).toBe(SHARE_STEPS.indexOf(hits[0]));
    }
  });

  it("never shades a county with one found notice as zero", () => {
    const [s] = countyShares([row("Alpine", 1, 300)]);
    expect(s.percent).toBe(1);
    expect(s.step).toBe(1);
  });

  it("leaves counties that owe nothing unshaded", () => {
    const [s] = countyShares([row("Modoc", 0, 0)]);
    expect(s.percent).toBeNull();
    expect(s.step).toBeNull();
    expect(s.id).toBe("county-modoc");
  });

  it("makes ids safe for anchors", () => {
    expect(countyId("San Luis Obispo")).toBe("county-san-luis-obispo");
  });
});

describe("county map shapes", () => {
  it("has the 58 California counties, each with a path", () => {
    expect(CA_COUNTY_PATHS).toHaveLength(58);
    expect(new Set(CA_COUNTY_PATHS.map((c) => c.name)).size).toBe(58);
    for (const c of CA_COUNTY_PATHS) expect(c.d.startsWith("M")).toBe(true);
  });

  const live = join(process.cwd(), "public-data", "live");
  it.runIf(existsSync(join(live, "manifest.json")))("matches every county name in the live data", () => {
    const data = readDataSet(live);
    const names = new Set(CA_COUNTY_PATHS.map((c) => c.name));
    const counties = [...new Set(data.districts.map((d) => d.county))];
    expect(counties.filter((c) => !names.has(c))).toEqual([]);
    const shares = countyShares(languageTables(data)?.counties ?? []);
    expect(shares.length).toBe(counties.length);
  });
});
