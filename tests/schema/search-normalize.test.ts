import { describe, expect, it } from "vitest";
import { normalizeForSearch } from "@/lib/search/normalize";

describe("search matching ignores punctuation, accents and extra spaces", () => {
  it.each([
    ["mt diablo", "Mt. Diablo Unified"],
    ["aromas san juan", "Aromas - San Juan Unified"],
    ["los  angeles", "Los Angeles Unified"],
    ["cajon", "Cajón Valley Union"],
    ["oneal", "O'Neal Elementary"],
    ["childrens", "Children\u2019s Academy"],
  ])("'%s' finds '%s'", (query, name) => {
    expect(normalizeForSearch(name).includes(normalizeForSearch(query))).toBe(true);
  });

  it("a query of only punctuation is empty", () => {
    expect(normalizeForSearch(" .-. ")).toBe("");
  });
});
