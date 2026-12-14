import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { hearItPair } = await import("@/lib/data/hear-it");

const sample = readDataSet(join(process.cwd(), "public-data", "sample"));

describe("hearItPair", () => {
  it("uses the district's own untagged and tagged PDFs when it has both", () => {
    const p = hearItPair(sample, "99000010000000")!;
    expect(p.untagged.id).toBe("sv-es");
    expect(p.tagged.id).toBe("sv-en");
    expect(p.untaggedFromElsewhere || p.taggedFromElsewhere).toBe(false);
  });

  it("borrows the missing side from another district and says so", () => {
    const p = hearItPair(sample, "99000040000000")!;
    expect(p.tagged.districtCds).toBe("99000040000000");
    expect(p.untaggedFromElsewhere).toBe(true);
    expect(p.untagged.pdf.tagged).toBe(false);
  });

  it("returns null for a district with no checked PDF", () => {
    expect(hearItPair(sample, "99000030000000")).toBeNull();
    expect(hearItPair(sample, "99000050000000")).toBeNull();
  });
});
