import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { franc } from "franc-all";
import { getMessages } from "@/messages";
import { LANGUAGE_ES } from "@/messages/es/words";
import { alternatesFor, basePath, localeOf, localePath, switchPath } from "@/lib/i18n/locale";
import { formatDate, formatNumber, plural } from "@/lib/content/format";

type Tree = Record<string, unknown>;
const isLeaf = (v: unknown) => typeof v !== "object" || v === null || "$$typeof" in (v as object);

/** Every path to a leaf ("home.title", "words.verdict.Found"), with the leaf's kind. */
function leaves(tree: Tree, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (isLeaf(v)) out.set(path, v === null ? "null" : typeof v);
    else for (const [p, kind] of leaves(v as Tree, path)) out.set(p, kind);
  }
  return out;
}

function strings(tree: Tree): string[] {
  return Object.values(tree).flatMap((v) => (typeof v === "string" ? [v] : isLeaf(v) ? [] : strings(v as Tree)));
}

const en = getMessages("en") as unknown as Tree;
const es = getMessages("es") as unknown as Tree;

describe("messages", () => {
  it("English and Spanish have exactly the same keys, and each key is the same kind of value", () => {
    const a = leaves(en);
    const b = leaves(es);
    expect([...b.keys()].sort()).toEqual([...a.keys()].sort());
    const kindMismatch = [...a].filter(([k, kind]) => b.get(k) !== kind && !(kind === "string" && b.get(k) === "string"));
    // A key may be an empty string in English and text in Spanish (Spanish-only notes), but both must be strings.
    expect(kindMismatch).toEqual([]);
    expect(a.size).toBeGreaterThan(40);
  });

  it("Spanish strings are written in Spanish (code check with franc), not copied from English", () => {
    const esText = strings(es).filter((s) => s.length > 0);
    expect(franc(esText.join(" "), { minLength: 50 })).toBe("spa");
    const enSet = new Set(strings(en).filter((s) => s.length > 12));
    const copied = esText.filter((s) => enSet.has(s));
    expect(copied).toEqual([]);
  });

  it("no messages file says illegal / noncompliant / violates, in either language", () => {
    const dir = join(process.cwd(), "messages");
    for (const lang of ["en", "es"]) {
      for (const f of readdirSync(join(dir, lang))) {
        const text = readFileSync(join(dir, lang, f), "utf8");
        expect(text, `${lang}/${f}`).not.toMatch(/\billegal|noncomplian|\bviolat|\bilegal|incumpl|\bviola\b|\bviolan?\b|\bviol\u00f3(?!\w)/iu);
      }
    }
  });

  it("Spanish speaks as one person (I), never we", () => {
    const dir = join(process.cwd(), "messages", "es");
    const we = /\b(nosotros|nuestr[oa]s?|encontramos|revisamos|buscamos|hicimos|usamos|leemos|podemos|tenemos|sabemos|creamos|vemos|decimos|contamos|mostramos)\b/i;
    for (const f of readdirSync(dir)) expect(readFileSync(join(dir, f), "utf8"), f).not.toMatch(we);
  });

  it("every language name in both data sets has a Spanish name", () => {
    const names = new Set<string>();
    for (const set of ["sample", "live"]) {
      const base = join(process.cwd(), "public-data", set);
      for (const n of JSON.parse(readFileSync(join(base, "language-needs.json"), "utf8")) as { language: string }[]) names.add(n.language);
      for (const n of JSON.parse(readFileSync(join(base, "notices.json"), "utf8")) as { languageDetected: string | null; languageClaimed: string | null }[]) {
        const l = n.languageDetected ?? n.languageClaimed;
        if (l) names.add(l);
      }
      for (const f of JSON.parse(readFileSync(join(base, "findings.json"), "utf8")) as { language: string }[]) names.add(f.language);
    }
    expect([...names].filter((n) => !(n in LANGUAGE_ES))).toEqual([]);
  });

  it("data words go through one map: verdicts and status words differ by language", () => {
    const w = getMessages("es").words;
    expect(w.verdict["Not found online"]).toBe("No encontrado en internet");
    expect(w.language("Spanish")).toBe("Español");
    expect(w.languageInSentence("Chinese (Simplified)")).toBe("chino (simplificado)");
    expect(w.language("Klingon")).toBe("Klingon");
    expect(getMessages("en").words.verdict["Can't tell"]).toBe("Can't tell");
  });
});

describe("locale paths", () => {
  it("maps paths both ways", () => {
    expect(localePath("es", "/")).toBe("/es");
    expect(localePath("es", "/method#counts-heading")).toBe("/es/method#counts-heading");
    expect(localePath("en", "/method")).toBe("/method");
    expect(localeOf("/es/district/1")).toBe("es");
    expect(localeOf("/estonia")).toBe("en");
    expect(basePath("/es")).toBe("/");
    expect(switchPath("/district/123", "es")).toBe("/es/district/123");
    expect(switchPath("/es/languages", "en")).toBe("/languages");
  });

  it("hreflang alternates name both languages and x-default", () => {
    expect(alternatesFor("es", "/method")).toEqual({
      canonical: "/es/method",
      languages: { en: "/method", es: "/es/method", "x-default": "/method" },
    });
  });

  it("formats dates and numbers per language", () => {
    expect(formatDate("2026-12-17T20:00:00Z", "es")).toBe("17 de diciembre de 2026");
    expect(formatDate("2026-12-17T20:00:00Z")).toBe("December 17, 2026");
    expect(formatNumber(1234, "es")).toBe("1,234");
    expect(plural(2, "escuela", "escuelas", "es")).toBe("2 escuelas");
  });
});
