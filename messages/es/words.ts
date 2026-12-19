import type { Messages } from "../types";

/**
 * Language names as CDE and the crawler write them, in Spanish. A name not listed here is shown as the data writes it
 * (tests/schema/messages.test.ts checks every language in both data sets is listed).
 */
export const LANGUAGE_ES: Record<string, string> = {
  English: "Inglés",
  Spanish: "Español",
  Vietnamese: "Vietnamita",
  Chinese: "Chino",
  "Chinese (Simplified)": "Chino (simplificado)",
  "Chinese (Traditional)": "Chino (tradicional)",
  Mandarin: "Mandarín",
  Cantonese: "Cantonés",
  Arabic: "Árabe",
  Armenian: "Armenio",
  "Chaldean Neo-Aramaic (Chaldean)": "Neoarameo caldeo (caldeo)",
  Farsi: "Persa (farsi)",
  French: "Francés",
  German: "Alemán",
  Hebrew: "Hebreo",
  Hindi: "Hindi",
  Hmong: "Hmong",
  Japanese: "Japonés",
  Khmer: "Jemer (camboyano)",
  Korean: "Coreano",
  "Mayan languages": "Lenguas mayas",
  Mixteco: "Mixteco",
  Pashto: "Pastún",
  "Philippine languages": "Lenguas de Filipinas",
  Tagalog: "Tagalo",
  Punjabi: "Panyabí",
  Russian: "Ruso",
  Somali: "Somalí",
  Telugu: "Telugu",
  Turkish: "Turco",
  Ukrainian: "Ucraniano",
  Urdu: "Urdu",
  ps: "Pastún",
  "Language not identified": "Idioma no identificado",
};

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export const words: Messages["words"] = {
  verdict: { Found: "Encontrado", "Not found online": "No encontrado en internet", "Can't tell": "No se sabe" },
  foundLinkOnly: "Encontrado (solo el enlace)",
  notCheckedYet: "Todavía no revisado",
  linkOnlyNote: "No pude abrir el archivo. Un enlace en la página del distrito dice el idioma y el año escolar.",
  access: {
    readable: "Se puede leer",
    partly: "Se puede leer en parte",
    "not-readable": "No se puede leer",
    "not-checked": "No revisado",
    "web-page": "Página web",
  },
  kind: {
    "annual-parent-rights": "aviso anual de los derechos de los padres",
    handbook: "manual para familias",
    "uniform-complaint": "aviso de procedimientos uniformes de quejas",
    other: "documento",
  },
  noLanguage: "Idioma no identificado",
  language: (name) => LANGUAGE_ES[name] ?? name,
  // In Spanish, language names are written in lower case inside a sentence ("en español"). Names of peoples stay as is.
  languageInSentence: (name) => {
    const es = LANGUAGE_ES[name];
    if (!es) return name;
    return name === "Hmong" || name === "Mixteco" ? es : lowerFirst(es).replace(/\(([A-ZÁÉÍÓÚ])/g, (_, c: string) => `(${c.toLowerCase()}`);
  },
};
