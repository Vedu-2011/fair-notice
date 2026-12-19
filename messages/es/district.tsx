// Spanish words for the district page. Same keys as messages/en/district.tsx. Written with AI help; checked by code
// (tests/schema/messages.test.ts) for being Spanish, not for meaning. First person singular, like the English page.
import type { ReactNode } from "react";
import type { Messages } from "../types";
import type { LinkParts, ReadingParts, SchoolCount, TopSchool } from "../en/district";
import { plural } from "@/lib/content/format";

const COLLEGE_AFTER_GRADE = 12;
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const joinList = (items: string[]) => (items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} y ${items.at(-1)}`);

function gradeWords(grade: number): string {
  const g = Math.round(grade);
  if (g > COLLEGE_AFTER_GRADE) return "muy difícil de leer (nivel universitario)";
  if (g < 1) return "se lee a nivel de más o menos primer grado";
  return `se lee más o menos al nivel de grado ${g}`;
}

const AI_FIELD_LABEL: Record<string, string> = {
  kind: "el tipo de documento",
  language: "el idioma",
  schoolYear: "el año escolar",
  containsNotice: "la respuesta sobre si trae el aviso de los derechos de los padres",
};

/** Picker labels for the ready-made requests, by lang tag. The name in the language itself stays as is. */
const LETTER_LABEL: Record<string, string> = {
  en: "Inglés",
  es: "Español",
  vi: "Vietnamita · Tiếng Việt",
  "zh-Hans": "Chino simplificado · 简体中文",
  "zh-Hant": "Chino tradicional · 繁體中文",
  tl: "Tagalo / filipino",
  ko: "Coreano · 한국어",
  ar: "Árabe · العربية",
  pa: "Panyabí · ਪੰਜਾਬੀ",
  ru: "Ruso · Русский",
  hmn: "Hmong · Hmoob",
  hy: "Armenio · Հայերեն",
  fa: "Persa · فارسی",
  uk: "Ucraniano · Українська",
};

export const district: Messages["district"] = {
  metaTitle: (name, county) => `${name}, condado de ${county}`,
  metaNotFound: "Distrito no encontrado",
  backToSearch: "Volver a la búsqueda",
  printLink: "Imprimir un resumen de una página",
  placeLine: (city, county, students, year) => (
    <>
      {city ? `${city}, ` : ""}condado de {county} · {students} estudiantes ({year})
    </>
  ),

  answer: {
    heading: "Lo que encontré",
    foundOf: (count) => (
      <>
        de {plural(count, "idioma requerido", "idiomas requeridos", "es")}: aviso encontrado en internet.
      </>
    ),
    noneRequired: (threshold, year) => (
      <>
        Ninguna escuela de este distrito llegó al {threshold}% en un idioma que no sea el inglés{year ? ` en ${year}` : ""}. Por eso, la ley no
        exige avisos traducidos en este distrito.
      </>
    ),
    plainSummary: (all, pdfs) =>
      `${all} de ${pdfs} ${pdfs === 1 ? "archivo PDF" : "archivos PDF"} de abajo ${all === 1 ? "pasa" : "pasan"} las 3 pruebas sencillas que necesita un lector de pantalla: etiquetas de orden de lectura, un título y el idioma.`,
    rowsIntro: (named) => (
      <>
        Aviso anual de los derechos de los padres para 2026-27 o 2025-26 que encontré en el sitio web de este distrito
        {named > 0 ? ` en ${plural(named, "idioma", "idiomas", "es")}` : ""}:
      </>
    ),
    notOpened: (count) => (
      <>
        No abrí{" "}
        {count === 1
          ? "otro archivo que podría ser un aviso anual, porque el sitio web pidió que las herramientas automáticas no lo descargaran."
          : `otros ${plural(count, "archivo", "archivos", "es")} que podrían ser avisos anuales, porque el sitio web pidió que las herramientas automáticas no los descargaran.`}
      </>
    ),
    noneFound: (notOpened) => (
      <>
        No encontré un aviso anual de los derechos de los padres de 2026-27 o 2025-26 en el sitio web de este distrito.
        {notOpened > 0
          ? notOpened === 1
            ? " No abrí 1 archivo que podría ser ese aviso, porque el sitio web pidió que las herramientas automáticas no lo descargaran."
            : ` No abrí ${plural(notOpened, "archivo", "archivos", "es")} que podrían ser ese aviso, porque el sitio web pidió que las herramientas automáticas no los descargaran.`
          : ""}{" "}
        Es posible que el distrito lo envíe en papel o por una aplicación.
      </>
    ),
    pending: (
      <>
        Los idiomas que se le exigen a este distrito salen del conteo del estado de los idiomas que hablan los estudiantes. Esos conteos todavía
        no están cargados, así que no puedo decir qué traducciones faltan.
      </>
    ) as ReactNode,
    compare: (pct, found, pairs, notFound, cantTell) =>
      `En los distritos que revisé, encontré el aviso en internet para el ${pct} de los idiomas requeridos (${found} de ${pairs}). El resto es «No encontrado en internet» (${notFound}) o «No se sabe» (${cantTell}).`,
    askLink: "Pida al distrito el aviso en su idioma",
    getLetter: "Obtener una carta para pedir este aviso",
    linkOnlyShare: (linkOnly, found) =>
      linkOnly === found
        ? found === 1 ? "Se basa en un enlace que no pude abrir." : `Los ${found} se basan en enlaces que no pude abrir.`
        : `${linkOnly} de ellos ${linkOnly === 1 ? "se basa en un enlace" : "se basan en enlaces"} que no pude abrir.`,
    noneOpened:
      "No pude abrir un aviso anual de los derechos de los padres de 2026-27 o 2025-26 en el sitio web de este distrito. Las respuestas «Encontrado (solo el enlace)» de arriba se basan en enlaces de la propia página del distrito que nombran el archivo.",
  },

  parent: {
    heading: (language) => `Lo que encuentra en internet una familia que lee ${language}`,
    headingFound: "Lo que encuentra en internet una familia",
    english: "Inglés",
    fileLine: (kind, year, pages) =>
      [kind === "annual" ? "Aviso anual" : "Manual para familias", year, pages ? plural(pages, "página", "páginas", "es") : null].filter(Boolean).join(", "),
    picture: (language) => `Imagen pequeña y borrosa de la primera página del aviso en ${language}`,
    notFound: (language) => `No se encontró una versión en ${language} en internet`,
    cantTell: (language) => `No se puede saber si hay una versión en ${language} en internet`,
    noEnglish: "No se encontró el aviso en inglés en internet",
    requiredAt: (schools, pct) => `Se exige: ${plural(schools, "escuela", "escuelas", "es")} con el ${pct}% o más`,
    alsoMissing: (list) => `Tampoco se encontró en internet: ${list}.`,
    askFor: (language) => `Obtener una carta para pedirlo en ${language}`,
    otherWays: "Publicarlo en internet no es la única forma de enviar el aviso. Puede llegar a casa en papel o por una aplicación.",
  },
  table: {
    heading: "Idiomas que se le exigen a este distrito",
    intro: (threshold, year) => (
      <>
        Cada idioma tiene por lo menos una escuela donde el {threshold}% o más de los estudiantes lo hablan
        {year ? ` (conteos del estado de ${year})` : ""}.
      </>
    ),
    language: "Idioma",
    posted: "¿Aviso publicado en internet?",
    schoolsAt: (threshold) => <>Escuelas con el {threshold}% o más</>,
    file: "El archivo",
    reader: "¿Lo puede leer un lector de pantalla?",
    couldNotOpen: "No pude abrir el archivo.",
    linkOnlyDefinition: (word) => (
      <>
        <strong>{word}</strong> quiere decir que un enlace en la página del distrito nombra el archivo; no lo abrí.
      </>
    ),
    schoolsAtLine: (threshold, line) => <>Escuelas con el {threshold}% o más: {line}</>,
    noFileFound: "No encontré ningún archivo.",
    noneFound: "No encontré ninguno",
    noFile: "Sin archivo",
    andMore: (count) => `; y ${plural(count, "escuela más", "escuelas más", "es")}`,
  },

  aiDependent: { lead: "Esta respuesta depende de una clasificación de la IA —", link: "vea cómo la revisé" },
  card: {
    sectionHeading: "Cada idioma requerido, en detalle",
    requiredBecause: (count: number, threshold: number, top: TopSchool, spoken: string[] | null, language: string) => (
      <>
        Se exige porque {count === 1 ? "1 escuela llega" : `${count} escuelas llegan`} al {threshold}% o más
        {top ? ` (la más alta: ${top.school}, ${top.percent})` : ""}.
        {spoken ? ` El estado lo cuenta como ${spoken.join(" y ")}; el aviso se escribe en ${language}.` : ""}
      </>
    ),
    whyLabel: "Por qué no lo puedo saber:",
    whatToDoLabel: "Lo que puede hacer:",
    goToRequest: "Ver la carta",
    handbookLink: "El enlace nombra un manual para familias, que puede incluir el aviso anual. No lo abrí para revisarlo.",
    notChecked: "Todavía no revisé este idioma.",
    whatWasChecked: "Lo que se revisó",
    schoolsSummary: (threshold, language) => (
      <>
        Escuelas con el {threshold}% o más en {language}
      </>
    ),
    schoolLine: (s: SchoolCount) => (
      <>
        {s.school}: {s.percent} ({s.speakers} de {s.enrollment} estudiantes
        {s.speaks ? ` hablan ${s.speaks}` : ""})
      </>
    ),
  },

  files: {
    foundHeading: "Archivos que encontré en el sitio web del distrito",
    otherHeading: "Otras versiones encontradas",
    moreLabel: "Manuales, otros documentos y archivos anteriores",
    checked: (date, note) => (
      <>
        Revisado el {date}.{note ? ` ${note}` : ""}
      </>
    ),
    checksBehind: "Las pruebas detrás de esto",
    linkText: (l: LinkParts) => {
      const year = l.year ?? "año no indicado";
      const size = l.pages !== null ? `PDF, ${l.pages} ${l.pages === 1 ? "página" : "páginas"}` : l.format === "pdf" ? "PDF" : "página web";
      return `${capitalize(l.kind)}${l.language ? ` en ${l.language}` : ", idioma no identificado"}, ${year} (${size})`;
    },
    status: {
      plainAll: "Pasa las 3 pruebas sencillas: tiene etiquetas de orden de lectura, un título y dice en qué idioma está.",
      plainSome: (passed, missing) => `Pasa ${passed} de 3 pruebas sencillas. Le falta: ${joinList(missing)}.`,
      plainNone: "No pasa ninguna de las 3 pruebas sencillas: no tiene etiquetas de orden de lectura, ni título, ni dice en qué idioma está.",
      missing: { tagged: "etiquetas de orden de lectura", titleSet: "un título", langSet: "la indicación del idioma" },
      fullTest: (passed, failed) =>
        `Prueba completa PDF/UA (muy estricta): ${passed ? "la pasó" : `no la pasó, falla en ${failed} ${failed === 1 ? "regla" : "reglas"}`}.`,
      fullTestNotRun: "Prueba completa PDF/UA (muy estricta): no la hice con este archivo.",
      pictures: "Las páginas son imágenes, así que un lector de pantalla no tiene palabras que leer.",
      robots: "No lo abrí: el sitio web pidió que las herramientas automáticas no descargaran este archivo.",
      couldNotOpen: "No se pudo abrir este PDF, así que no lo pude revisar.",
      webPage: "Es una página web, así que las pruebas de PDF no aplican.",
    },
  },

  pdfChecks: {
    hasText: "tiene texto de verdad (no solo imágenes de las páginas)",
    tagged: "tiene etiquetas (orden de lectura)",
    langSet: "dice en qué idioma está",
    titleSet: "tiene un título",
    plainHeading: "3 pruebas sencillas",
    alsoHeading: "También revisé",
    yes: "Sí: ",
    no: "No: ",
    strict: (passed, failed) => (
      <>
        Prueba completa PDF/UA (muy estricta): {passed ? "la pasó" : `no la pasó, falla en ${failed} ${failed === 1 ? "regla" : "reglas"}`}.
      </>
    ),
    insideHeading: "Lo que hay dentro del archivo",
    alt: (status, p) => {
      const pictures = (n: number) => plural(n, "imagen", "imágenes", "es");
      if (status === "no-pictures") return "Imágenes: ninguna, así que no hace falta texto alternativo.";
      if (status === "all") return p.figures === 1 ? "Imágenes: la única imagen tiene texto alternativo." : `Imágenes: las ${pictures(p.figures)} tienen texto alternativo.`;
      if (status === "some") return `Imágenes: ${p.withAlt} de ${pictures(p.figures)} tienen texto alternativo.`;
      if (status === "none") return p.figures === 1 ? "Imágenes: la única imagen no tiene texto alternativo." : `Imágenes: ninguna de las ${pictures(p.figures)} tiene texto alternativo.`;
      return `Imágenes: ${pictures(p.images)} en las páginas que no están etiquetadas como imágenes, así que no encontré texto alternativo para ellas.`;
    },
    structure: (s) => {
      if (s.elements === 0) return "Etiquetas dentro: ninguna, así que un lector de pantalla no recibe títulos, listas ni tablas.";
      const list = `${plural(s.headings, "título", "títulos", "es")}, ${plural(s.lists, "lista", "listas", "es")}, ${plural(s.tables, "tabla", "tablas", "es")}, ${plural(s.links, "enlace", "enlaces", "es")}`;
      const note = s.tables > 0 && s.tableHeaders === 0 ? " Ninguna de las tablas marca una celda de encabezado." : "";
      return `Etiquetas dentro: ${list}.${note}`;
    },
  },

  pdfAccess: {
    heading: "Acceso a los PDF",
    intro: (files) =>
      `Abrí ${files === 1 ? "el PDF del aviso anual" : `los ${files} PDF del aviso anual`} en el sitio web de este distrito y leí lo que trae ${files === 1 ? "el archivo" : "cada uno"}. Esto muestra lo que contienen los archivos. No es una prueba con un lector de pantalla, y estas cuentas no son una calificación.`,
    sectionNote: "Solo cuento los archivos que pude abrir.",
    of: (x, n) => `${x} de ${n}`,
    basics: "Lo básico",
    basicRows: { tagged: "Tiene etiquetas (orden de lectura)", langSet: "Dice en qué idioma está", titleSet: "Tiene un título", hasText: "Tiene texto de verdad" },
    structureHeading: "Etiquetas dentro del archivo",
    structureRows: { headings: "Tiene títulos", lists: "Tiene listas", tables: "Tiene tablas", tablesWithHeaderCells: "Tablas que marcan celdas de encabezado", links: "Tiene enlaces etiquetados" },
    altHeading: "Imágenes y texto alternativo",
    altRows: {
      "no-pictures": "Sin imágenes",
      all: "Todas las imágenes tienen texto alternativo",
      some: "Algunas imágenes tienen texto alternativo",
      none: "Ninguna imagen tiene texto alternativo",
      "pictures-untagged": "Imágenes sin etiquetar, así que no se encontró texto alternativo",
    },
    notRead: (n) => `${n === 1 ? "1 archivo no se pudo leer" : `${n} archivos no se pudieron leer`} para estas líneas.`,
    more: "Cómo leí estos archivos",
  },

  reading: (r: ReadingParts) => {
    const pages = r.pages > 0 ? plural(r.pages, "página", "páginas", "es") : null;
    const parts: string[] = [];
    if (r.grade !== null) parts.push(gradeWords(r.grade));
    else if (r.score !== null) parts.push(`tiene un puntaje de facilidad de lectura en español de ${r.score} de 100 (más alto es más fácil)`);
    if (parts.length === 0) return pages ? capitalize(`${pages}.`) : null;
    const sentence = pages ? `${pages}; ${parts.join(", ")}.` : `${parts.join(", ")}.`;
    const long = r.longPct !== null ? ` El ${r.longPct}% de sus oraciones tiene más de 25 palabras.` : "";
    return capitalize(sentence) + long;
  },

  aiNote: (fields) => {
    if (fields.every((f) => f === "language")) return "Un asistente de IA sugirió el idioma. El código lo comparó con el texto.";
    const others = joinList(fields.filter((f) => f !== "language").map((f) => AI_FIELD_LABEL[f] ?? f));
    if (fields.includes("language")) {
      return `Un asistente de IA sugirió el idioma y el código lo revisó. ${capitalize(others)}: solo del asistente de IA.`;
    }
    return `${capitalize(others)}: de un asistente de IA. El código no lo pudo revisar.`;
  },

  cantTell: {
    blocked: "El sitio web del distrito pidió que las herramientas automáticas no descargaran sus archivos de avisos, así que no los pude abrir para revisarlos.",
    noYear: "Encontré archivos de avisos en el sitio web, pero ninguno dice el año escolar, así que no sé si alguno es de este año.",
    oldOnly: "Solo encontré avisos de años escolares anteriores en el sitio web.",
    handbookWithoutNotice: "Encontré un manual de este año escolar, pero no trae el aviso anual de los derechos de los padres.",
    oldCopy: (language) => `Encontré una copia en ${language}, pero es de un año escolar anterior o no dice el año, así que no cuenta.`,
    languageUnclear: "Encontré el aviso de este año, pero no pude saber en qué idioma está.",
    crawlGap: "Mi herramienta de búsqueda no pudo terminar de leer el sitio web de este distrito, o no pudo abrir una página o un archivo que podría tener una copia. Por eso no puedo decir que falta.",
    nothingFound: "No encontré el aviso anual en ninguna parte del sitio web. Puede estar en una página que mi herramienta de búsqueda no pudo abrir.",
    next: (language) => `Pida el aviso de este año en ${language} en la oficina de la escuela. La carta de abajo está lista para copiar.`,
  },

  hearIt: {
    heading: "Lo que hace un lector de pantalla con estos archivos",
    intro: "Esto no es una grabación. Revisé cada archivo, y las líneas de abajo dicen lo que suele hacer un lector de pantalla, según lo que encontré.",
    harder: "Más difícil de escuchar",
    easier: "Más fácil de escuchar",
    elsewhere: "Es de otro distrito: este distrito no tiene un ejemplo de este tipo.",
    notYearly: "Este no es el aviso anual de los derechos de los padres. Es el archivo más parecido de este tipo que pude revisar.",
    reading: "Extensión y nivel de lectura: ",
    title: { lead: "Tiene un título.", heard: "El lector dice el título cuando se abre." },
    noTitle: { lead: "No tiene título.", heard: "El lector dice el nombre del archivo, que muchas veces es una serie de letras y números." },
    pictures: { lead: "Las páginas son imágenes.", heard: "El lector no dice nada, o dice «en blanco», en cada página. No hay palabras que leer." },
    tags: { lead: "Tiene etiquetas.", heard: "El lector sigue el orden que puso el autor." },
    noTags: {
      lead: "No tiene etiquetas de orden de lectura.",
      heard: "El lector adivina el orden. Las columnas, los números de página y los encabezados pueden salir mezclados.",
    },
    lang: { lead: "Dice en qué idioma está.", heard: "El lector escoge la voz correcta." },
    noLang: {
      lead: "No dice en qué idioma está.",
      heard: "El lector usa su voz de siempre. Un aviso en español o en vietnamita leído con una voz en inglés es difícil de entender.",
    },
  },

  ask: {
    button: "Pedir este aviso al distrito",
    heading: (language: string): string => `Una carta para pedir el aviso en ${language}`,
    intro: "La carta pide; no dice que el distrito hizo algo mal: un distrito puede haber enviado el aviso de otra manera. Este sitio no envía nada y no guarda nada. Yo hago la carta aquí, en su navegador, y usted la envía.",
    nameLabel: "Su nombre (opcional)",
    schoolLabel: "La escuela de su hijo o hija (opcional)",
    hint: "Si deja un espacio vacío, la carta lo omite.",
    yourLanguage: "Carta en su idioma",
    english: "La misma carta en inglés",
    onlyLetter: "La carta",
    machine: "Traducción automática. Yo escribí la versión en inglés. Un modelo de IA la tradujo y otra IA la leyó de vuelta en inglés para revisar el sentido. Ninguna persona que hable este idioma la ha leído. Si algo se ve mal, envíe la versión en inglés.",
    noParent: (language: string): string => `Todavía no tengo una versión lista de esta carta en ${language}. La carta en inglés está abajo.`,
    otherLanguages: "Otros idiomas están en el cuadro de la carta, más abajo en esta página.",
    copy: "Copiar las cartas",
    print: "Imprimir las cartas",
    email: "Abrir en el correo",
    emailNote: "Se abre su aplicación de correo con la carta en inglés ya escrita (un enlace con las dos cartas es demasiado largo para algunas aplicaciones de correo). Para enviar la carta en su idioma, use Copiar y péguela. El campo \"Para\" queda vacío: no tengo una dirección de correo del distrito con una fuente que pueda mostrar, así que no la adivino.",
    copied: "Copiado. Pegue las cartas en un correo o en una nota para la oficina de la escuela.",
    copyFailed: "No se pudo copiar aquí. Seleccione la carta de arriba y cópiela usted.",
    close: "Cerrar",
    findHeading: "Busque la oficina de su distrito",
    findIntro: "Para enviar la carta necesita una dirección. Estos dos lugares la tienen:",
    siteLink: (district: string): string => `Sitio web de ${district} (el sitio que revisé)`,
    directoryLink: "Directorio de Escuelas de California, del Departamento de Educación de California (busque la oficina del distrito)",
    directoryNote: "No pude abrir la página del directorio con mis herramientas, así que compruebe que el enlace funcione.",
  },

  reply: {
    heading: "¿Hay algo equivocado aquí? Dígamelo",
    intro: "Si un aviso que no encontré está en el sitio web de este distrito, o un número de aquí parece estar mal, dígamelo. Se abre un reporte público en GitHub con este distrito ya escrito. Necesita una cuenta gratuita de GitHub.",
    link: "Reportar un problema en esta página",
    checked: (date) => `Datos revisados el ${date}.`,
    issueTitle: (name) => `Problema en la página de ${name}`,
    issueBody: (name, cds) =>
      `Distrito: ${name}\nCódigo CDS: ${cds}\n\nQué parece estar mal (y un enlace al aviso si lo tiene):\n`,
  },
  request: {
    heading: "Lo que puede hacer",
    intro: (ec, ccr) => (
      <>
        Pida al distrito el aviso en su idioma y en una forma que su lector de pantalla pueda leer. Aquí hay una carta corta que puede
        copiar y enviar a la oficina de la escuela o al distrito. La carta cita el{" "}
        {ec} y el{" "}
        {ccr}. Usted puede responder a cualquier aviso en inglés o en su idioma.
      </>
    ),
    ecCite: "Código de Educación de California, § 48985",
    ccrCite: "Código de Reglamentos de California, título 5, § 11316",
    pickerLabel: "Idioma de la carta",
    mustUse: "Idiomas que se le exigen a este distrito",
    other: "Otros idiomas",
    all: "Idiomas",
    missingLead: "Todavía no hay una versión lista en ",
    missingTail: ". La versión en inglés tiene un espacio en blanco donde puede escribir su idioma.",
    machineWords: "Traducción automática. El código revisó que usa palabras comunes de este idioma. Ninguna persona revisó la redacción.",
    machineText: "Traducción automática. El código revisó que está escrita en este idioma. Ninguna persona revisó la redacción.",
    copy: "Copiar la carta",
    print: "Imprimir la carta",
    copied: "Copiada. Péguela en un correo electrónico o en una nota para la oficina de la escuela.",
    copyFailed: "No se pudo copiar aquí. Seleccione la carta de arriba y cópiela usted.",
    letterLabel: (lang, label) => LETTER_LABEL[lang] ?? label,
    // "en lenguas de Filipinas ni en turco": the lead-in ends with "en", so each later item repeats it.
    joinMissing: (items) => {
      const parts = items.map((x, i) => (i === 0 ? x : `en ${x}`));
      return parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} ni ${parts[parts.length - 1]}`;
    },
  },

  meaning: {
    heading: "Lo que quieren decir las palabras",
    readable: "Un lector de pantalla puede leer el archivo en orden, y pasa la prueba estricta PDF/UA.",
    partly: "Un lector de pantalla lo puede leer en orden, pero no pasa la prueba completa PDF/UA, o no hice esa prueba con este archivo.",
    notReadable: "Las páginas son imágenes, o el archivo no tiene etiquetas, así que un lector de pantalla tiene que adivinar.",
    notChecked: "No abrí el archivo, o no pude abrirlo.",
    found: "Hay un aviso de 2026-27 o 2025-26 en ese idioma publicado en el sitio web del distrito. El año aparece al lado.",
    foundLinkOnly:
      "No pude abrir el archivo, pero un enlace en la propia página del distrito dice el idioma y el año 2026-27 o 2025-26. Esta evidencia es más débil que la de un archivo que abrí.",
    notFound: "Busqué en las páginas que revisé y no encontré el aviso. Es posible que lo envíen a casa en papel o por una aplicación.",
    cantTell:
      "No pude revisarlo con seguridad. El sitio web bloqueó las descargas, un archivo no decía el año escolar, solo había un aviso anterior, o no encontré el aviso. Cada idioma dice cuál fue el caso.",
  },

  closing: " Un distrito puede entregar los avisos en mano, enviarlos por correo o por una aplicación. Esta página solo muestra lo que está publicado en su sitio web.",
};
