import { describe, expect, it } from "vitest";
import { Finding } from "@/lib/schema/finding";

const found = {
  districtCds: "01100170000000",
  language: "Spanish",
  verdict: "Found" as const,
  reason: "A Spanish copy is posted.",
  evidence: [{ kind: "notice" as const, noticeId: "n1", text: "Spanish notice" }],
};

describe("foundWhere", () => {
  it("accepts the three places on a Found finding, and none", () => {
    for (const w of ["district page", "handbook", "school site"]) {
      expect(Finding.safeParse({ ...found, foundWhere: w }).success).toBe(true);
    }
    expect(Finding.safeParse(found).success).toBe(true);
  });

  it("rejects an unknown place, or a place on a verdict that is not Found", () => {
    expect(Finding.safeParse({ ...found, foundWhere: "somewhere" }).success).toBe(false);
    const cantTell = { ...found, verdict: "Can't tell" as const, evidence: [{ kind: "note" as const, text: "n" }], foundWhere: "handbook" };
    expect(Finding.safeParse(cantTell).success).toBe(false);
  });
});
