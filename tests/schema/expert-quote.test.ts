import { describe, expect, it } from "vitest";
import { KIMMONS_QUOTE } from "@/lib/content/expert-quote";

describe("expert quote", () => {
  it("is word for word what Prof. Kimmons wrote (never edit it)", () => {
    expect(KIMMONS_QUOTE.text).toBe(
      "Some checks can be determined with strong reliability (such as the Flesch-Kincaid reading level or whether an alt text for an image exists), while others are more subjective",
    );
    expect(`${KIMMONS_QUOTE.name}, ${KIMMONS_QUOTE.org}`).toBe("Royce Kimmons, PhD, Brigham Young University");
  });
});
