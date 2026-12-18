import { describe, expect, test } from "vitest";
import { ISSUE_REPO, issueUrl } from "@/lib/content/report-issue";
import { getMessages } from "@/messages";

describe("right-of-reply issue link", () => {
  test("opens a new issue on the project repo with the title and body encoded", () => {
    const url = new URL(issueUrl({ title: "Problem on the page for A & B", body: "District: A & B\nCDS code: 123" }));
    expect(url.origin + url.pathname).toBe(`https://github.com/${ISSUE_REPO}/issues/new`);
    expect(url.searchParams.get("title")).toBe("Problem on the page for A & B");
    expect(url.searchParams.get("body")).toBe("District: A & B\nCDS code: 123");
  });

  test("never contains an email address, in either language", () => {
    for (const locale of ["en", "es"] as const) {
      const r = getMessages(locale).district.reply;
      const text = [r.heading, r.intro, r.link, r.issueTitle("X"), r.issueBody("X", "1"), issueUrl({ title: r.issueTitle("X"), body: r.issueBody("X", "1") })].join(" ");
      expect(text).not.toMatch(/\S+@\S+\.\S+/);
    }
  });

  test("the page copy names the district and the CDS code in the prefilled body", () => {
    for (const locale of ["en", "es"] as const) {
      const body = getMessages(locale).district.reply.issueBody("Example USD", "99000010000000");
      expect(body).toContain("Example USD");
      expect(body).toContain("99000010000000");
    }
  });
});
