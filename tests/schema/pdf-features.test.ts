// Key PDF features: the counts, the schema, and that the numbers in docs/PDF-FEATURES.md match the published data.
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Notice } from "@/lib/schema";
import { citedNoticePdfs, pdfFeatureCounts } from "@/lib/data/pdf-features";
import { ALT_CROSS_CHECK } from "@/lib/content/pdf-features-check";
import { notice } from "./fixtures";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");

const structure = { elements: 5, headings: 1, paragraphs: 2, lists: 0, tables: 1, tableHeaders: 0, links: 1 };
const features = (alt: "all" | "none" | "no-pictures", s = structure) => ({
  lang: "en-US",
  textPagesPct: 100,
  alt: { status: alt, figures: alt === "no-pictures" ? 0 : 2, figuresWithAlt: alt === "all" ? 2 : 0, images: alt === "no-pictures" ? 0 : 2 },
  structure: s,
});
const withPdf = (id: string, f?: ReturnType<typeof features>, tagged = true) =>
  Notice.parse({ ...notice, id, pdf: { ...notice.pdf, tagged, ...(f ? { features: f } : {}) } });

describe("pdfFeatureCounts", () => {
  it("counts each feature from the rows", () => {
    const rows = [
      withPdf("a", features("all")),
      withPdf("b", features("none", { ...structure, tableHeaders: 2, headings: 0 })),
      withPdf("c", features("no-pictures", { ...structure, elements: 0, headings: 0, paragraphs: 0, tables: 0, links: 0 }), false),
      withPdf("d"), // opened, but its tags were not read
    ];
    const c = pdfFeatureCounts(rows);
    expect(c.files).toBe(4);
    expect(c.read).toBe(3);
    expect(c.tagged).toBe(3);
    expect(c.titleSet).toBe(0);
    expect(c.alt).toEqual({ "no-pictures": 1, all: 1, some: 0, none: 1, "pictures-untagged": 0 });
    expect(c.headings).toBe(1);
    expect(c.tables).toBe(2);
    expect(c.tablesWithHeaderCells).toBe(1);
    expect(c.noTags).toBe(1);
  });

  it("is all zeros with no rows", () => {
    const c = pdfFeatureCounts([]);
    expect([c.files, c.read, c.headings, c.noTags]).toEqual([0, 0, 0, 0]);
  });

  it("only cites yearly parent rights PDFs that were opened", () => {
    const rows = [
      withPdf("a"),
      Notice.parse({ ...notice, id: "b", kind: "handbook" }),
      Notice.parse({ ...notice, id: "c", pdf: null, format: "html" }),
    ];
    expect(citedNoticePdfs(rows).map((n) => n.id)).toEqual(["a"]);
  });
});

describe("schema", () => {
  it("accepts a notice without features (older data)", () => {
    expect(Notice.safeParse(withPdf("a")).success).toBe(true);
  });
  it("rejects an alt status it does not know", () => {
    const bad = { ...notice, pdf: { ...notice.pdf, features: { ...features("all"), alt: { status: "great", figures: 1, figuresWithAlt: 1, images: 1 } } } };
    expect(Notice.safeParse(bad).success).toBe(false);
  });
});

const doc = readFileSync(join(process.cwd(), "docs", "PDF-FEATURES.md"), "utf8").replace(/\s+/g, " ");
const live = readDataSet(join(process.cwd(), "public-data", "live"));
const liveHasFeatures = !live.manifest.madeUp && pdfFeatureCounts(citedNoticePdfs(live.notices)).read > 0;

describe("docs/PDF-FEATURES.md", () => {
  it("states the veraPDF cross-check the site shows", () => {
    expect(doc).toContain(`**${ALT_CROSS_CHECK.tested}** parent rights files`);
    expect(doc).toContain(`**${ALT_CROSS_CHECK.same} of ${ALT_CROSS_CHECK.tested} agree**`);
    expect(doc).toContain(ALT_CROSS_CHECK.rule);
  });

  it.skipIf(!liveHasFeatures)("quotes the published counts for the yearly notices", () => {
    const c = pdfFeatureCounts(citedNoticePdfs(live.notices));
    const row = (label: string, x: number) => expect(doc, label).toMatch(new RegExp(`\\| ${label} \\| ${x} \\|`));
    row("Tagged", c.tagged);
    row("Language set", c.langSet);
    row("Title set", c.titleSet);
    row("Real text", c.hasText);
    row("Has headings", c.headings);
    row("Has lists", c.lists);
    row("Has tables", c.tables);
    row("Has links", c.links);
    row("Tables with header cells \\(of \\d+\\)", c.tablesWithHeaderCells);
    row("Paragraph tags", live.notices.filter((n) => n.kind === "annual-parent-rights" && (n.pdf?.features?.structure.paragraphs ?? 0) > 0).length);
    row("No tags at all", c.noTags);
    const figs = citedNoticePdfs(live.notices).flatMap((n) => (n.pdf?.features ? [n.pdf.features.alt] : []));
    const figures = figs.reduce((t, a) => t + a.figures, 0);
    const withAlt = figs.reduce((t, a) => t + a.figuresWithAlt, 0);
    expect(doc).toContain(`${figures.toLocaleString("en-US")} Figure tags and ${withAlt.toLocaleString("en-US")} of them carry alt text`);
    expect(doc).toContain(`Yearly parent rights notices that are PDFs and were opened: **${c.files}**`);
    expect(doc).toContain(
      `no pictures ${c.alt["no-pictures"]} · all have alt text ${c.alt.all} · some have alt text ${c.alt.some} · none have alt text ${c.alt.none} · pictures without tags ${c.alt["pictures-untagged"]}`,
    );
  });

  it.skipIf(!liveHasFeatures)("every opened PDF in the live data has its features read", () => {
    const all = pdfFeatureCounts(live.notices);
    expect(all.read).toBe(all.files);
  });
});
