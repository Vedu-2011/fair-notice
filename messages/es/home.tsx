import type { ReactNode } from "react";
import type { Messages } from "../types";

export const home: Messages["home"] = {
  joinAnd: "y",
  school: ["escuela", "escuelas"],
  page: ["página", "páginas"],
  district: ["distrito", "distritos"],
  owedAt: (language, schools) => `${language} en ${schools}`,
  storyOwes: (name, pct, where, owedList) => (
    <>
      {name} tiene escuelas donde el {pct}% o más de los estudiantes hablan un mismo idioma que no es el inglés:{" "}
      {where}. La ley dice que su aviso anual de los derechos de los padres también debe enviarse en {owedList}.
    </>
  ),
  storyEnglishOnly: (year, pages, tagged) => (
    <>
      La única copia que encontré en su sitio web está en inglés: el aviso de {year}, de {pages}
      {tagged ? "." : ". El archivo no tiene etiquetas, así que un lector de pantalla tiene que adivinar en qué orden leerlo."}
    </>
  ),
  storyCaveat: (owedList) => (
    <>
      Eso no prueba que el distrito nunca lo envíe en {owedList}. Puede llegar a casa en papel o por una aplicación. Pero yo no
      lo encontré en internet, así que un padre o una madre que lo busque ahí tal vez tampoco lo encuentre.
    </>
  ),
  storyLink: (name) => <>Lea lo que encontré sobre {name}</>,
  readerThreeRest: (checked) =>
    `de ${checked} archivos PDF del aviso anual de los derechos de los padres pasan las tres pruebas sencillas que necesita un lector de pantalla.`,
  heroLine: (count, dates) => (
    <>
      {count} distritos escolares de California, sitios web revisados: {dates}
    </>
  ),
  title: "¿Pueden todos los padres de California leer el aviso de sus derechos?",
  heroLines: ["¿Pueden todos los padres", "de California leer el aviso", "de sus derechos?"],
  tiles: {
    heading: "Búsquelo, escúchelo, pídalo.",
    district: "Lo que publicó un distrito",
    hear: "Lo que dice un lector de pantalla",
    letter: "Una carta para pedirle el aviso a la escuela",
    languages: "Todos los idiomas, lado a lado",
    print: "Una página para imprimir y llevar",
    pause: "Pausar los videos",
    play: "Reproducir los videos",
  },
  englishPdf: "PDF en inglés",
  close: { word: "derechos", heading: "¿Está ahí su aviso?", action: "Buscar mi distrito" },
  statewideLabel: "En todo California",
  intro: (pct) => (
    <>
      Cada distrito escolar debe enviar a las familias un aviso anual de sus derechos. Cuando el {pct}% o más de los estudiantes de una
      escuela hablan un mismo idioma que no es el inglés, el aviso también debe estar en ese idioma.
    </>
  ),
  factsHeading: "Lo que encontré en todo California",
  languageRest: (required, one) =>
    one
      ? `de ${required} idioma requerido: aviso encontrado en internet.`
      : `de ${required} idiomas requeridos: aviso encontrado en internet.`,
  countedPerDistrict: (found) =>
    `Lo cuento por distrito: un distrito que debe enviar el aviso en español y en vietnamita cuenta como 2. «${found}» quiere decir un aviso de 2026-27 o de 2025-26.`,
  notCheckedYet: (n) => <>{n} todavía sin revisar.</>,
  everyOtherLanguage: "Todos los demás idiomas",
  seeEachLanguage: "Ver cada idioma",
  noLanguageDataRest: (districts) =>
    `de ${districts} distritos tienen un aviso anual de los derechos de los padres de 2025-26 o 2026-27 que pude encontrar en internet.`,
  noLanguageData:
    "Los idiomas que se le exigen a cada distrito salen del conteo anual que hace el estado de los idiomas que hablan los estudiantes. Esos conteos todavía no están cargados en esta versión, así que esta página no dice qué traducciones faltan.",
  splitFound: (found, required) => <>{found} de {required} encontrados</>,
  noneOwed: "Ningún idioma requerido",
  readerOpened: (checked, tested) => `Abrí ${checked} de estos archivos PDF y les hice la prueba completa a ${tested}. `,
  plainCheck: { tagged: "Tiene etiquetas (orden de lectura)", titleSet: "Tiene título", langSet: "Dice en qué idioma está" },
  plainCheckOf: (n, of) => `${n} de ${of}`,
  plainCheckSr: (label, n, of) => `${label}: ${n} de ${of} archivos PDF.`,
  plainWhy:
    "Las etiquetas le dicen a un lector de pantalla en qué orden leer la página. El título es lo primero que dice, en lugar del nombre del archivo. El idioma le dice qué voz usar.",
  whyThree: "Por eso empiezo con las tres pruebas sencillas de arriba: cada una cambia lo que oye quien usa un lector de pantalla.",
  fullTestLine: (passed, tested) => `Prueba completa PDF/UA (muy estricta): pasan ${passed} de ${tested}.`,
  typicalFile: (n) => ` Tiene muchas reglas pequeñas, y un archivo típico falla en ${n} de ellas.`,
  notRunYet: "La prueba completa para lectores de pantalla (PDF/UA) todavía no se ha hecho con estos datos.",
  notOpened: (n, count) =>
    n === 1 ? (
      <>{count} aviso anual más no se abrió: el sitio web del distrito pidió a las herramientas automáticas que no lo descargaran.</>
    ) : (
      <>{count} avisos anuales más no se abrieron: el sitio web del distrito pidió a las herramientas automáticas que no los descargaran.</>
    ),
  whyItMatters: (
    <>
      El lector de pantalla de un padre ciego o de una madre ciega puede convertir un PDF sin etiquetas en
      un revoltijo, y uno escaneado en silencio. Un padre o una madre que no lee inglés no puede usar un aviso que está solo en
      inglés. En los dos casos, tal vez nunca conozca los derechos que el aviso debe explicarle.
    </>
  ) as ReactNode,
  onlyYearly: (link) => (
    <>
      Estos números cuentan solo el aviso anual de los derechos de los padres. En{" "}
      {link} se ve cómo encajan con todos los demás archivos que revisé.
    </>
  ),
  howItWorks: "Cómo funciona",
  door: {
    label: (name) => `Lo que encuentra publicado en internet una familia de ${name}`,
    caveat: "No encontrado en internet no prueba que nunca se envió. Puede llegar a casa en papel.",
    howIGotThis: "Cómo lo obtuve",
    more: (n) => `y ${n} ${n === 1 ? "idioma requerido más" : "idiomas requeridos más"}`,
  },
  map: {
    heading: "Condado por condado",
    intro: (pct) =>
      `Cada condado tiene un tono según el porcentaje de sus idiomas requeridos que encontré publicados en internet. Más oscuro quiere decir que encontré más. Los condados con rayas no tienen ninguna escuela donde el ${pct}% o más de los estudiantes hable un mismo idioma que no sea el inglés, así que allí la ley pide solo inglés.`,
    label: "Mapa de los 58 condados de California. Cada condado es un enlace a su fila en la lista de abajo.",
    skip: "Saltar el mapa e ir a la lista de condados",
    hint: "Ponga el cursor sobre un condado, o llegue a él con la tecla Tab, y aquí verá sus números. Haga clic o toque un condado para abrir su lista de distritos.",
    countyName: (county) => `Condado de ${county}`,
    linkLabel: (county, found, required, pct) =>
      `Condado de ${county}: se encontraron en internet ${found} de ${required} idiomas requeridos (${pct}%)`,
    linkLabelNone: (county) => `Condado de ${county}: no se exige ningún idioma además del inglés`,
    linkLabelMissing: (county) => `Condado de ${county}: no hay distritos en estos datos`,
    readoutFound: (found, required, pct) => `Se encontraron en internet ${found} de ${required} idiomas requeridos (${pct}%)`,
    readoutDistricts: (owing, total, one) =>
      `${owing} de ${total} distritos ${one ? "debe" : "deben"} enviar el aviso en otro idioma además del inglés`,
    readoutNone: "No se exige ningún idioma además del inglés",
    readoutMissing: "No hay distritos en estos datos",
    legendTitle: "Porcentaje de los idiomas requeridos encontrados en internet",
    legendNone: "Solo se exige inglés",
    smallNote: (n, pairs) =>
      `${n === "1" ? "A 1 condado se le exigen" : `A ${n} condados se les exigen`} menos de ${pairs} idiomas en total, así que un solo aviso puede cambiar su tono. La lista da los números reales.`,
    listHeading: "Todos los distritos por condado",
    rowFound: (found, required) => `${found} de ${required} encontrados`,
    rowNone: "solo se exige inglés",
  },
  methodLink: "Cómo funciona la revisión, y sus límites",
  search: {
    ariaLabel: "Buscar un distrito",
    label: "Busque su distrito escolar",
    hint: "Escriba el nombre de un distrito, una escuela, una ciudad o un condado. Los resultados salen abajo mientras escribe; la tecla Enter abre el primero.",
    placeholder: (example) => `Por ejemplo: ${example}`,
    noMatches: "No hay resultados. Pruebe con una parte más corta del nombre.",
    matches: (n, max) => `${n} ${n === 1 ? "resultado" : "resultados"}${n > max ? `; se muestran los primeros ${max}` : ""}.`,
    schoolDistrict: "Distrito escolar",
    schoolIn: (district) => `Escuela de ${district}`,
  },
  bars: {
    caption: (total, one) =>
      one ? <>Lo que encontré para el único idioma requerido</> : <>Lo que encontré para los {total} idiomas requeridos</>,
    srRow: (label, count, one, pct) => `${label}: ${count} ${one ? "idioma" : "idiomas"} (${pct}%)`,
  },
  summary:
    "Fair Notice revisa si cada distrito escolar de California publica su aviso anual de los derechos de los padres en los idiomas que exige la ley, y si un lector de pantalla lo puede leer.",
  splitSr: (label, found, required, pct) => `${label}: ${found} de ${required} encontrados (${pct}%)`,
  cantTellLine: (word, reasons, many) =>
    `«${word}» quiere decir que mi herramienta no lo pudo resolver, no que el distrito hiciera algo mal. ${many ? "Las razones más comunes" : "La razón"}: ${reasons}.`,
  cantTellCause: {
    blocked: "el sitio web no dejó descargar los archivos",
    "no-year": "el archivo no dice el año escolar",
    "old-only": "solo había avisos de años anteriores",
    "handbook-without-notice": "un manual que no trae el aviso",
    "old-copy": "solo una copia anterior en ese idioma",
    "language-unclear": "no se sabe el idioma del archivo",
    "nothing-found": "no encontré el aviso en el sitio",
    "crawl-gap": "mi herramienta de búsqueda no pudo leer todo el sitio",
  },
};
