// Key PDF features, counted from the published rows (never typed). One function serves the district "PDF access"
// panel and the statewide summary on /research, so the two can never disagree about how a count is made.
import type { AltStatus, Notice, PdfCheck } from "@/lib/schema";

export type PdfFeatureCounts = {
  /** PDFs that were opened and checked (the base for the four basic features). */
  files: number;
  tagged: number;
  langSet: number;
  titleSet: number;
  /** Real text on at least half of the sampled pages. */
  hasText: number;
  /** PDFs whose tag tree and pictures were read (the base for everything below). */
  read: number;
  /** Read PDFs by what their pictures look like to a screen reader. */
  alt: Record<AltStatus, number>;
  /** Read PDFs that have at least one of these tags. */
  headings: number;
  lists: number;
  tables: number;
  /** Read PDFs with a table, and of those how many mark at least one header cell. */
  tablesWithHeaderCells: number;
  links: number;
  /** Read PDFs whose tag tree holds no tags at all (untagged, or tagged with nothing in it). */
  noTags: number;
};

const ALT_ZERO: Record<AltStatus, number> = { "no-pictures": 0, all: 0, some: 0, none: 0, "pictures-untagged": 0 };

/** Counts over the notices that have PDF checks. Each notice passed in is one file (dedupe by link first if needed). */
export function pdfFeatureCounts(notices: readonly Notice[]): PdfFeatureCounts {
  const pdfs: PdfCheck[] = notices.flatMap((n) => (n.pdf ? [n.pdf] : []));
  const read = pdfs.flatMap((p) => (p.features ? [p.features] : []));
  const alt = { ...ALT_ZERO };
  for (const f of read) alt[f.alt.status] += 1;
  const withTag = (pick: (s: PdfFeatureCountsStructure) => number) => read.filter((f) => pick(f.structure) > 0).length;
  return {
    files: pdfs.length,
    tagged: pdfs.filter((p) => p.tagged).length,
    langSet: pdfs.filter((p) => p.langSet).length,
    titleSet: pdfs.filter((p) => p.titleSet).length,
    hasText: pdfs.filter((p) => p.hasText).length,
    read: read.length,
    alt,
    headings: withTag((s) => s.headings),
    lists: withTag((s) => s.lists),
    tables: withTag((s) => s.tables),
    tablesWithHeaderCells: read.filter((f) => f.structure.tables > 0 && f.structure.tableHeaders > 0).length,
    links: withTag((s) => s.links),
    noTags: read.filter((f) => f.structure.elements === 0).length,
  };
}

type PdfFeatureCountsStructure = NonNullable<PdfCheck["features"]>["structure"];

/** The PDFs a district page or the statewide count reports on: the yearly parent rights notices that were opened. */
export function citedNoticePdfs(notices: readonly Notice[]): Notice[] {
  return notices.filter((n) => n.kind === "annual-parent-rights" && n.pdf !== null);
}
