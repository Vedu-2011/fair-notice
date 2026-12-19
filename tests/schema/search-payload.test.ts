import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";
import { localePath } from "@/lib/i18n/locale";
import { packSearchItems, placeIn, unpackSearchItems, searchExample } from "@/lib/search/payload";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { searchIndex } = await import("@/lib/data/derive");

describe("the search file the home page fetches", () => {
  const items = searchIndex(readDataSet(join(process.cwd(), "public-data/sample")));

  it.each(["en", "es"] as const)("packs and unpacks the whole list unchanged in %s", (locale) => {
    const back = unpackSearchItems(packSearchItems(items, locale), locale);
    const expected = items.map((i) => ({ ...i, href: localePath(locale, i.href), place: placeIn(locale, i.place) }));
    expect(back).toEqual(expected);
  });

  it("keeps every district name and place once, not once per school", () => {
    const packed = packSearchItems(items, "en");
    expect(packed.items).toHaveLength(items.length);
    expect(packed.districts.length).toBeLessThanOrEqual(items.length);
    expect(new Set(packed.districts.map(([, cds]) => cds)).size).toBe(packed.districts.length);
  });

  it("writes Spanish county names the way the page does", () => {
    expect(placeIn("es", "Fremont, Alameda County")).toBe("Fremont, condado de Alameda");
    expect(placeIn("en", "Fremont, Alameda County")).toBe("Fremont, Alameda County");
  });

  it("picks the shortest 'Unified' district for the placeholder", () => {
    const names = items.filter((i) => i.kind === "district" && i.name.endsWith(" Unified")).map((i) => i.name);
    const shortest = Math.min(...names.map((n) => n.length));
    expect(searchExample(items)?.length).toBe(shortest);
  });
});
