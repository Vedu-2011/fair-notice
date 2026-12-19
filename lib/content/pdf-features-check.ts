// How the PDF feature reader was checked against veraPDF. Measured Dec 19, 2026 and written out in docs/PDF-FEATURES.md
// (a test keeps these two numbers equal to that file). Only the alt-text answer can be compared: it is the one feature
// that veraPDF reports as a single rule (PDF/UA-1 rule 7.3-1, "Figure tags shall include alternative text").
export const ALT_CROSS_CHECK = { tested: 455, same: 455, rule: "7.3-1" } as const;
