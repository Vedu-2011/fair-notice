// Pipeline text (finding.reason and evidence.text in public-data/*/findings.json) is written in English by the crawler.
// On /es each known sentence pattern is rewritten in Spanish. Words copied from a district's own website (the link text
// in 'Link on the district's page: "…"') stay as the district wrote them and come back as a quote part, so the page can
// mark them. A sentence with no Spanish pattern comes back unchanged with translated: false, and the page marks it
// lang="en" so a screen reader reads it with an English voice.
import type { Locale } from "./locale";
import { tidyReason } from "@/lib/data/cant-tell";
import { LANGUAGE_ES } from "@/messages/es/words";
import { getMessages } from "@/messages";

export type DataTextPart = string | { quote: string };
export type DataText = { parts: DataTextPart[]; translated: boolean };

type Rule = { re: RegExp; es: (m: RegExpMatchArray, lang: (name: string) => string) => DataTextPart[] };

/** Every sentence pattern the pipeline writes today (live and sample data), with its Spanish version. */
const RULES: Rule[] = [
  // live: reasons
  {
    re: /^My crawler did not find a current notice in any language, so it cannot say about this one\.$/,
    es: () => ["Mi herramienta de búsqueda no encontró un aviso actual en ningún idioma, así que no puedo decir nada sobre este idioma."],
  },
  {
    re: /^An? (.+) copy of the annual parent rights notice is posted\.$/,
    es: (m, lang) => [`Está publicada una copia en ${lang(m[1])} del aviso anual de los derechos de los padres.`],
  },
  {
    re: /^An? (.+) copy of the annual parent rights notice is posted on the websites of two of its schools, (.+) and (.+)\. I did not find one on the district's own website\.$/,
    es: (m, lang) => [
      `Está publicada una copia en ${lang(m[1])} del aviso anual de los derechos de los padres en los sitios web de dos de sus escuelas, ${m[2]} y ${m[3]}. No encontré una en el sitio web del propio distrito.`,
    ],
  },
  {
    re: /^A link on the district's own page names an? (.+) copy for the current school year\. I did not open the file, so this rests on the link\.$/,
    es: (m, lang) => [
      `Un enlace en la propia página del distrito nombra una copia en ${lang(m[1])} para este año escolar. No abrí el archivo, así que esto se basa solo en el enlace.`,
    ],
  },
  {
    re: /^A current English notice was found on the district site, but none in (.+)\.$/,
    es: (m, lang) => [`Encontré un aviso actual en inglés en el sitio web del distrito, pero ninguno en ${lang(m[1])}.`],
  },
  {
    re: /^A copy in this language was found, but not for the current school year or not clearly labeled\.$/,
    es: () => ["Encontré una copia en este idioma, pero no es del año escolar actual o no dice con claridad de qué año es."],
  },
  {
    re: /^A current notice was found whose language could not be read, so it cannot say about this one\.$/,
    es: () => ["Encontré un aviso actual, pero no pude saber en qué idioma está, así que no puedo decir nada sobre este idioma."],
  },
  // live: why a pair is Can't tell instead of Not found online (the gate in pipeline/publish/publish.py)
  {
    re: /^I have no record of how completely the crawler read this district's site, so it cannot say about this one\.$/,
    es: () => ["No tengo registro de qué tan completo leyó mi herramienta de búsqueda el sitio de este distrito, así que no puedo decir nada sobre este idioma."],
  },
  {
    re: /^The district's home page could not be opened by my crawler, so it cannot say about this one\.$/,
    es: () => ["Mi herramienta de búsqueda no pudo abrir la página principal del distrito, así que no puedo decir nada sobre este idioma."],
  },
  {
    re: /^My crawler stopped at its page limit before it finished reading this district's site, so it cannot say about this one\.$/,
    es: () => ["Mi herramienta de búsqueda se detuvo en su límite de páginas antes de terminar de leer el sitio de este distrito, así que no puedo decir nada sobre este idioma."],
  },
  {
    re: /^A page about notices or translations was seen but could not be opened, so it cannot say about this one\.$/,
    es: () => ["Vi una página sobre avisos o traducciones, pero no se pudo abrir, así que no puedo decir nada sobre este idioma."],
  },
  {
    re: /^A notice page had almost no text I could read, so it cannot say about this one\.$/,
    es: () => ["Una página de avisos tenía casi nada de texto que yo pudiera leer, así que no puedo decir nada sobre este idioma."],
  },
  {
    re: /^A file that may be an? (.+) copy could not be opened, so it cannot say about this one\.$/,
    es: (m, lang) => [`No se pudo abrir un archivo que podría ser una copia en ${lang(m[1])}, así que no puedo decir nada sobre este idioma.`],
  },
  {
    re: /^A file that may be an? (.+) copy is blocked by the district's robots\.txt, so I did not open it and it cannot say about this one\.$/,
    es: (m, lang) => [
      `El archivo robots.txt del distrito bloquea un archivo que podría ser una copia en ${lang(m[1])}, así que no lo abrí y no puedo decir nada sobre este idioma.`,
    ],
  },
  {
    re: /^A notice in Arabic, Farsi or Urdu was found, and my reader mixes those three up, so it cannot say about this one\.$/,
    es: () => ["Encontré un aviso en árabe, farsi o urdu, y mi lector confunde esos tres idiomas, así que no puedo decir nada sobre este idioma."],
  },
  // live: evidence
  {
    re: /^Link on the district's page: "(.*)" \(school year (\d{4}-\d{2}); file not opened\)$/,
    es: (m) => ['Enlace en la página del distrito: "', { quote: m[1] }, `" (año escolar ${m[2]}; no abrí el archivo)`],
  },
  {
    re: /^(.+) notice, school year (\d{4}-\d{2})$/,
    es: (m, lang) => [`Aviso en ${lang(m[1])}, año escolar ${m[2]}`],
  },
  { re: /^District website checked by the crawler\.$/, es: () => ["Mi herramienta de búsqueda revisó el sitio web del distrito."] },
  // sample data
  {
    re: /^A (\d{4}-\d{2}) (.+) annual notice is posted on the district's parent rights page\.$/,
    es: (m, lang) => [`El aviso anual de ${m[1]} en ${lang(m[2])} está publicado en la página de derechos de los padres del distrito.`],
  },
  {
    re: /^The parent rights page and the site search showed (.+) and (.+) only\.$/,
    es: (m, lang) => [`La página de derechos de los padres y la búsqueda en el sitio solo mostraron ${lang(m[1])} y ${lang(m[2])}.`],
  },
  {
    re: /^A (\d{4}-\d{2}) (.+) annual notice is posted next to the English one\.$/,
    es: (m, lang) => [`El aviso anual de ${m[1]} en ${lang(m[2])} está publicado al lado del aviso en inglés.`],
  },
  {
    re: /^The district website blocked the checker, so nothing could be read\.$/,
    es: () => ["El sitio web del distrito bloqueó mi herramienta de búsqueda, así que no pude leer nada."],
  },
  {
    re: /^An? (.+) annual notice is posted, but it is the (\d{4}-\d{2}) edition, not (\d{4}-\d{2})\.$/,
    es: (m, lang) => [`Hay un aviso anual en ${lang(m[1])} publicado, pero es el de ${m[2]}, no el de ${m[3]}.`],
  },
  {
    re: /^No (.+) version on the notice page or in a site search\.$/,
    es: (m, lang) => [`No hay versión en ${lang(m[1])} en la página de avisos ni en la búsqueda del sitio.`],
  },
  { re: /^(.+) annual notice, (\d{4}-\d{2})$/, es: (m, lang) => [`Aviso anual en ${lang(m[1])}, ${m[2]}`] },
  { re: /^District parent rights page$/, es: () => ["Página de derechos de los padres del distrito"] },
  { re: /^Site search for the (.+) title$/, es: (m, lang) => [`Búsqueda en el sitio del título en ${lang(m[1])}`] },
  { re: /^Site returned a bot check page on every try\.$/, es: () => ["El sitio mostró una página de control contra robots en cada intento."] },
  { re: /^District notices page$/, es: () => ["Página de avisos del distrito"] },
];

class UnknownLanguage extends Error {}

/** One pipeline sentence in the page's language. English: shown as is (tidied). */
export function translateDataText(text: string, locale: Locale = "en"): DataText {
  if (locale === "en") return { parts: [tidyReason(text)], translated: true };
  const words = getMessages(locale).words;
  const lang = (name: string) => {
    if (!(name in LANGUAGE_ES)) throw new UnknownLanguage(name);
    return words.languageInSentence(name);
  };
  for (const rule of RULES) {
    const m = text.match(rule.re);
    if (!m) continue;
    try {
      return { parts: rule.es(m, lang), translated: true };
    } catch (e) {
      if (e instanceof UnknownLanguage) break;
      throw e;
    }
  }
  return { parts: [tidyReason(text)], translated: false };
}

/** The same text as one plain string (quote parts keep their words). */
export function dataTextString(d: DataText): string {
  return d.parts.map((p) => (typeof p === "string" ? p : p.quote)).join("");
}
