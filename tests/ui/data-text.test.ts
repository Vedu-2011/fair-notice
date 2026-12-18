import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dataTextString, translateDataText } from "@/lib/i18n/data-text";
import { tidyReason } from "@/lib/data/cant-tell";

type Finding = { reason: string; evidence: { text: string }[] };

function texts(set: "live" | "sample"): string[] {
  const findings = JSON.parse(readFileSync(join(process.cwd(), "public-data", set, "findings.json"), "utf8")) as Finding[];
  return [...new Set(findings.flatMap((f) => [f.reason, ...f.evidence.map((e) => e.text)]))];
}

describe("translateDataText", () => {
  it.each(["live", "sample"] as const)("every reason and evidence line in %s findings has a Spanish version (no English fallback)", (set) => {
    const all = texts(set);
    expect(all.length).toBeGreaterThan(5);
    const missed = all.filter((t) => !translateDataText(t, "es").translated);
    expect(missed).toEqual([]);
    for (const t of all) expect(dataTextString(translateDataText(t, "es"))).not.toBe(t);
  });

  it("English shows the pipeline text as before (tidied only)", () => {
    for (const t of [...texts("live"), ...texts("sample")]) {
      expect(translateDataText(t, "en")).toEqual({ parts: [tidyReason(t)], translated: true });
      expect(translateDataText(t)).toEqual(translateDataText(t, "en"));
    }
  });

  it("keeps the district's own link wording as a quote part", () => {
    const d = translateDataText('Link on the district\'s page: "Aviso Anual 2026-27 (Español)" (school year 2026-27; file not opened)', "es");
    expect(d.translated).toBe(true);
    expect(d.parts).toEqual(['Enlace en la página del distrito: "', { quote: "Aviso Anual 2026-27 (Español)" }, '" (año escolar 2026-27; no abrí el archivo)']);
  });

  it("puts the language name in Spanish, lower case inside the sentence", () => {
    expect(dataTextString(translateDataText("A Arabic copy of the annual parent rights notice is posted.", "es"))).toBe(
      "Está publicada una copia en árabe del aviso anual de los derechos de los padres.",
    );
    expect(dataTextString(translateDataText("Vietnamese notice, school year 2025-26", "es"))).toBe("Aviso en vietnamita, año escolar 2025-26");
  });

  it("flags text it does not know, and a language with no Spanish name, so the page can mark it lang=en", () => {
    expect(translateDataText("Something new the pipeline wrote.", "es")).toEqual({ parts: ["Something new the pipeline wrote."], translated: false });
    expect(translateDataText("A Klingon copy of the annual parent rights notice is posted.", "es").translated).toBe(false);
  });

  it("never says illegal, noncompliant or violates in Spanish", () => {
    const out = [...texts("live"), ...texts("sample")].map((t) => dataTextString(translateDataText(t, "es"))).join(" ");
    expect(out).not.toMatch(/ilegal|incumpl|\bviola/i);
  });
});
