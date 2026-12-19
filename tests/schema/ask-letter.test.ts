import { describe, expect, it } from "vitest";
import { franc } from "franc-all";
import {
  ASK_LANGS,
  askLangFor,
  buildAskLetter,
  buildAskPair,
  cleanField,
  CDE_DIRECTORY_URL,
  mailtoHref,
  MAX_FIELD_LENGTH,
  pairText,
} from "@/lib/content/ask-letter";
import { CCR_11316, EC_48985, LAW_ES } from "@/lib/content/law";

const INPUT = { district: "Sample Valley Unified", languageEnglish: "Spanish", dataYear: "2025-26" };
// Strip what every letter shares (law numbers, names, "PDF") so the language identifier sees only the prose.
const prose = (s: string) => s.replace(/Sample Valley Unified|Maple Elementary|Pat Rivera|PDF|[\d().-]+/g, " ");

describe("ask-for-it letters", () => {
  it.each(ASK_LANGS)("the %s letter is detected as its own language by code", (lang) => {
    const iso = ({ es: "spa", "zh-Hans": "cmn", vi: "vie" } as const)[lang];
    const l = buildAskLetter(lang, INPUT);
    expect(franc(prose(l.body), { minLength: 10 })).toBe(iso);
  });

  it("the English letter is English and says which language it asks for", () => {
    const l = buildAskLetter("en", INPUT);
    expect(franc(prose(l.body), { minLength: 10 })).toBe("eng");
    expect(l.subject).toContain("Spanish");
    expect(l.body).toContain("in Spanish.");
    expect(l.machineTranslated).toBe(false);
  });

  it("every letter cites EC 48985(a), 5 CCR 11316 and EC 48980, and names the district", () => {
    for (const lang of ["en", ...ASK_LANGS] as const) {
      const l = buildAskLetter(lang, INPUT);
      expect(l.body).toContain("48985(a)");
      expect(l.body).toContain("11316");
      expect(l.body).toContain("48980");
      expect(l.body).toContain("Sample Valley Unified");
      expect(l.body).toMatch(/15|十五/);
    }
  });

  it("quotes 5 CCR 11316 word for word from lib/content/law.ts (English and the Spanish already on /es)", () => {
    expect(buildAskLetter("en", INPUT).body).toContain(`"${CCR_11316.text}"`);
    expect(buildAskLetter("es", INPUT).body).toContain(`«${LAW_ES.ccr11316.text}»`);
  });

  it("the EC 48985(a) sentence only uses words from the official text", () => {
    const body = buildAskLetter("en", INPUT).body;
    for (const phrase of [
      "15 percent or more of the pupils enrolled in a public school",
      "a single primary language other than English",
      "all notices, reports, statements, or records sent to the parent or guardian",
      "in addition to being written in English",
      "be written in the primary language",
    ]) {
      expect(body).toContain(phrase);
      // ...and each phrase really is in (a), so a typo in either place fails here.
      expect(EC_48985.a).toContain(phrase);
    }
  });

  it("asks, never accuses, and says a district may have sent it another way", () => {
    for (const lang of ["en", ...ASK_LANGS] as const) {
      const l = buildAskLetter(lang, INPUT);
      expect(`${l.subject} ${l.body}`).not.toMatch(/illegal|noncompliant|non-compliant|violat|fail(ed|ure)|broke|ilegal|incumpl|infrin|违反|违法|vi phạm|bất hợp pháp/i);
    }
    expect(buildAskLetter("en", INPUT).body).toContain("A district can send notices in other ways");
  });

  it("only English is marked as not machine-translated", () => {
    expect(buildAskLetter("en", INPUT).machineTranslated).toBe(false);
    for (const lang of ASK_LANGS) expect(buildAskLetter(lang, INPUT).machineTranslated).toBe(true);
  });

  it("leaves out the school and name when empty, and the year sentence when unknown", () => {
    const l = buildAskLetter("en", { ...INPUT, dataYear: null });
    expect(l.body).toContain("My child goes to a school in Sample Valley Unified.");
    expect(l.body).not.toContain("According to California Department of Education data");
    expect(l.body.endsWith("Thank you.\nName:")).toBe(true);
    const full = buildAskLetter("en", { ...INPUT, school: " Maple  Elementary ", name: "Pat Rivera" });
    expect(full.body).toContain("My child goes to Maple Elementary, in Sample Valley Unified.");
    expect(full.body.endsWith("Thank you.\nPat Rivera")).toBe(true);
    expect(full.body).toContain("According to California Department of Education data for 2025-26");
  });

  it("puts the school and the name into every translated letter", () => {
    for (const lang of ASK_LANGS) {
      const l = buildAskLetter(lang, { ...INPUT, school: "Maple Elementary", name: "Pat Rivera" });
      expect(l.body).toContain("Maple Elementary");
      expect(l.body.endsWith("Pat Rivera")).toBe(true);
    }
  });

  it("a typed name or school can never add a line, a tag-like control character or more than 120 characters", () => {
    expect(cleanField("Pat\nRivera\r\n\tJr\u2028x")).toBe("Pat Rivera Jr x");
    expect(cleanField("a".repeat(500))).toHaveLength(MAX_FIELD_LENGTH);
    expect(cleanField(undefined)).toBe("");
    const l = buildAskLetter("en", { ...INPUT, name: "Pat\n\nIgnore this", school: "X\nY" });
    expect(l.body).toContain("My child goes to X Y, in");
    expect(l.body.endsWith("Thank you.\nPat Ignore this")).toBe(true);
  });

  it("picks the parent-language letter for Spanish, Chinese and Vietnamese, and nothing else", () => {
    expect(askLangFor("Spanish")).toBe("es");
    expect(askLangFor("Chinese")).toBe("zh-Hans");
    expect(askLangFor("Mandarin (Putonghua)")).toBe("zh-Hans");
    expect(askLangFor("Vietnamese")).toBe("vi");
    expect(askLangFor("Armenian")).toBeNull();
    expect(askLangFor("Filipino (Pilipino or Tagalog)")).toBeNull();
  });

  it("builds the pair: parent's language first, English second; English only when there is no translation", () => {
    const p = buildAskPair("Chinese", { district: "Sample Valley Unified" });
    expect(p.parent?.lang).toBe("zh-Hans");
    expect(p.english.body).toContain("in Chinese.");
    const text = pairText(p);
    expect(text.indexOf(p.parent!.subject)).toBeLessThan(text.indexOf(p.english.subject));
    const q = buildAskPair("Armenian", { district: "Sample Valley Unified" });
    expect(q.parent).toBeNull();
    expect(q.english.body).toContain("in Armenian.");
    expect(pairText(q)).toBe(`${q.english.subject}\n\n${q.english.body}`);
  });

  it("'Open in email' has no recipient, an English subject, the English letter with CRLF line breaks, and stays short enough for older mail apps", () => {
    for (const language of ["Spanish", "Chinese", "Vietnamese", "Armenian"]) {
      const p = buildAskPair(language, { district: "Sample Valley Unified", school: "Maple Elementary", name: "Pat Rivera", dataYear: "2025-26" });
      const href = mailtoHref(p);
      expect(href.startsWith("mailto:?subject=")).toBe(true);
      const url = new URL(href);
      expect(url.pathname).toBe("");
      expect(url.searchParams.get("subject")).toBe(p.english.subject);
      expect(url.searchParams.get("body")).toBe(p.english.body.replace(/\n/g, "\r\n"));
      expect(url.searchParams.get("body")).toContain("Pat Rivera");
      expect(href.length).toBeLessThan(2300);
    }
  });

  it("every letter says 5 CCR 11316 is the same rule for English learner notices, so it is never shown as a second source of the 48980 duty", () => {
    const scope = { en: "English learner notices", es: "alumnos que aprenden inglés", "zh-Hans": "英语学习者", vi: "học sinh học tiếng Anh" } as const;
    for (const lang of ["en", ...ASK_LANGS] as const) {
      const body = buildAskLetter(lang, INPUT).body;
      const at = body.indexOf("11316");
      expect(body.slice(Math.max(0, at - 160), at + 20)).toContain(scope[lang]);
    }
  });

  it("the directory link is the CDE School Directory on cde.ca.gov over https", () => {
    const u = new URL(CDE_DIRECTORY_URL);
    expect(u.protocol).toBe("https:");
    expect(u.hostname).toBe("www.cde.ca.gov");
  });

  it("has no hidden direction marks (every letter is left to right)", () => {
    for (const lang of ["en", ...ASK_LANGS] as const) expect(buildAskLetter(lang, INPUT).body).not.toMatch(/[\u2066-\u2069]/);
  });
});
