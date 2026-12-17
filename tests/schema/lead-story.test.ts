import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { leadStory } = await import("@/lib/data/lead-story");
const { noticeLanguage } = await import("@/lib/data/derive");

const live = readDataSet(join(process.cwd(), "public-data", "live"));
const sample = readDataSet(join(process.cwd(), "public-data", "sample"));

describe("home page lead story", () => {
  it("reads Irvine from the live data: languages, school counts, the English PDF", () => {
    const s = leadStory(live);
    if (live.manifest.languageData !== "full") return;
    expect(s).not.toBeNull();
    expect(s!.name).toBe("Irvine Unified");
    expect(s!.owed.map((o) => o.language)).toContain("Chinese");
    expect(s!.owed[0].schools).toBeGreaterThanOrEqual(s!.owed[s!.owed.length - 1].schools);
    expect(s!.pages).toBeGreaterThan(0);
  });

  it("is skipped when the district is not in the data (sample)", () => {
    expect(leadStory(sample)).toBeNull();
  });

  it("is skipped when a required language is no longer Not found online", () => {
    const changed = { ...live, findings: live.findings.map((f) => (f.districtCds === "30736500000000" ? { ...f, verdict: "Found" as const } : f)) };
    expect(leadStory(changed)).toBeNull();
  });

  it("is skipped when the district posts a copy in any other language, even one it does not owe", () => {
    const english = live.notices.find((n) => n.districtCds === "30736500000000" && n.kind === "annual-parent-rights" && noticeLanguage(n) === "English");
    expect(english).toBeDefined();
    const korean = { ...english!, id: `${english!.id}-ko`, url: `${english!.url}?lang=ko`, languageClaimed: "Korean", languageDetected: "Korean" };
    const changed = { ...live, notices: [...live.notices, korean] };
    expect(leadStory(changed)).toBeNull();
  });
});
