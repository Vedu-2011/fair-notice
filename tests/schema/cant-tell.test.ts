import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";
import { countsAsAnnualNotice, FOUND_SCHOOL_YEARS, type Notice } from "@/lib/schema";
import { notice } from "./fixtures";
import { cantTellCause, cantTellNext, cantTellWhy, tidyReason } from "@/lib/data/cant-tell";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");

const NONE = { reason: "My crawler did not find a current notice in any language, so it cannot say about this one." };
const make = (id: string, over: Partial<Notice>): Notice => ({ ...notice, id, url: `https://example.org/${id}.pdf`, ...over });

describe("cantTellCause", () => {
  it("uses the finding's own reason for an old copy or an unclear language", () => {
    expect(cantTellCause({ reason: "A copy in this language was found, but not for the current school year or not clearly labeled." }, [])).toBe("old-copy");
    expect(cantTellCause({ reason: "A current notice was found whose language could not be read, so it cannot say about this one." }, [])).toBe("language-unclear");
  });

  it("says blocked when this year's file was not downloaded for robots.txt", () => {
    expect(cantTellCause(NONE, [make("a", { schoolYear: "2026-27", pdf: null, checkSkipped: "robots" })])).toBe("blocked");
  });

  it("says no year when the opened notice files show no school year", () => {
    expect(cantTellCause(NONE, [make("a", { schoolYear: null }), make("b", { kind: "handbook", schoolYear: null, pdf: null, checkSkipped: "robots" })])).toBe("no-year");
  });

  it("says blocked when only undated or old files were blocked", () => {
    expect(cantTellCause(NONE, [make("a", { schoolYear: null, pdf: null, checkSkipped: "robots" })])).toBe("blocked");
  });

  it("says handbook-without-notice for this year's handbook that lacks it", () => {
    expect(cantTellCause(NONE, [make("a", { kind: "handbook", schoolYear: "2025-26", containsNotice: false })])).toBe("handbook-without-notice");
  });

  it("says old-only and nothing-found", () => {
    expect(cantTellCause(NONE, [make("a", { schoolYear: "2019-20" })])).toBe("old-only");
    expect(cantTellCause(NONE, [make("a", { kind: "uniform-complaint", schoolYear: "2026-27" })])).toBe("nothing-found");
    expect(cantTellCause(NONE, [])).toBe("nothing-found");
  });
});

describe("Can't tell wording", () => {
  it("is one plain sentence with a next step, and never blames", () => {
    for (const c of ["blocked", "no-year", "old-only", "handbook-without-notice", "old-copy", "language-unclear", "nothing-found"] as const) {
      const s = cantTellWhy(c, "Korean") + " " + cantTellNext("Korean");
      expect(s).not.toMatch(/illegal|noncompliant|violat|crawler/i);
      expect(s).toContain("Korean");
    }
  });

  it("tidies pipeline text", () => {
    expect(tidyReason("A Arabic copy of the annual parent rights notice is posted.")).toBe("An Arabic copy of the annual parent rights notice is posted.");
    expect(tidyReason("A Spanish copy")).toBe("A Spanish copy");
    expect(tidyReason("A link on the district's own page names a Armenian copy for the current school year.")).toBe(
      "A link on the district's own page names an Armenian copy for the current school year.",
    );
    expect(tidyReason("names a Spanish copy")).toBe("names a Spanish copy");
    expect(tidyReason("A Urdu copy")).toBe("A Urdu copy");
    expect(tidyReason("A Ukrainian copy")).toBe("A Ukrainian copy");
    expect(tidyReason("District website checked by the crawler")).toBe("District website checked by my search tool");
  });
});

describe("live data", () => {
  it("every Can't tell gets a cause", () => {
    const data = readDataSet(join(process.cwd(), "public-data", "live"));
    const counts: Record<string, number> = {};
    for (const f of data.findings.filter((x) => x.verdict === "Can't tell")) {
      const c = cantTellCause(f, data.notices.filter((n) => n.districtCds === f.districtCds));
      counts[c] = (counts[c] ?? 0) + 1;
    }
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(data.findings.filter((x) => x.verdict === "Can't tell").length);
    console.info("Can't tell causes (live):", counts);
  });

  it("never says 'only older years' when the district has a current yearly notice", () => {
    const data = readDataSet(join(process.cwd(), "public-data", "live"));
    const wrong = data.findings.filter((f) => {
      if (f.verdict !== "Can't tell") return false;
      const notices = data.notices.filter((n) => n.districtCds === f.districtCds);
      if (cantTellCause(f, notices) !== "old-only") return false;
      return notices.some((n) => !n.checkSkipped && n.schoolYear !== null && (FOUND_SCHOOL_YEARS as readonly string[]).includes(n.schoolYear) && countsAsAnnualNotice(n));
    });
    expect(wrong.map((f) => `${f.districtCds} ${f.language}`)).toEqual([]);
  });
});
