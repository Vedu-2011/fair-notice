// Made-up records for schema tests only.
export const district = {
  cds: "99000010000000",
  name: "Sample Valley Unified",
  county: "Sample County",
  enrollment: 1200,
  source: { file: "cdenroll2526.txt", year: "2025-26" },
};
export const school = {
  cds: "99000019900001",
  districtCds: district.cds,
  name: "Sample Valley Elementary",
  enrollment: 400,
  source: { file: "cdenroll2526.txt", year: "2025-26" },
};
export const need = {
  level: "school" as const,
  cds: school.cds,
  districtCds: district.cds,
  language: "Spanish",
  el: 50,
  fep: 30,
  enrollment: 400,
  percent: 20,
  meetsThreshold: true,
  source: { file: "elsch2526.txt", year: "2025-26" },
};
export const notice = {
  id: "n1",
  districtCds: district.cds,
  kind: "annual-parent-rights" as const,
  languageClaimed: "Spanish",
  languageDetected: "Spanish",
  schoolYear: "2026-27",
  url: "https://example.org/notice-es.pdf",
  format: "pdf" as const,
  foundVia: "district-page" as const,
  checkedAt: "2026-12-12T16:00:00-08:00",
  pdf: { tagged: true, hasText: true, langSet: true, titleSet: false, pages: 24 },
};
export const finding = {
  districtCds: district.cds,
  language: "Spanish",
  verdict: "Found" as const,
  reason: "A 2026-27 Spanish annual notice is posted on the district page.",
  evidence: [{ kind: "notice" as const, noticeId: "n1", url: notice.url, text: "Spanish annual notice, 2026-27" }],
};
export const manifest = {
  version: 1 as const,
  set: "sample" as const,
  madeUp: true,
  publishedAt: "2026-12-12T16:30:00-08:00",
  languageDataYear: "2025-26",
  checkedFrom: "2026-12-12T16:00:00-08:00",
  checkedTo: "2026-12-12T16:00:00-08:00",
  sources: [{ name: "Made-up sample", file: "sample", year: "2025-26" }],
};
