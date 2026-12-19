// Spanish words for the one-page printable summary (/es/district/[cds]/print). Written with AI help; code checks that the keys match English.
import type { Messages } from "../types";

export const print: Messages["print"] = {
  translationNote:
    "Traducción hecha con ayuda de IA y revisada por código. Ningún traductor profesional la ha revisado.",
  metaTitle: (name) => `Resumen de una página: ${name}`,
  metaNotFound: "Distrito no encontrado",
  eyebrow: "Fair Notice · resumen de una página",
  screen: {
    back: "Volver a la página completa",
    hint: "Esta página está hecha para imprimirse en una sola hoja. Si prefieres un archivo, elige Guardar como PDF en la ventana de impresión.",
    printButton: "Imprimir esta página",
  },
  owed: {
    heading: "Idiomas que este distrito debe usar",
    intro: (threshold, year) =>
      `Un idioma es obligatorio cuando al menos una escuela tiene ${threshold}% o más de estudiantes que lo hablan${year ? ` (conteos del estado para ${year})` : ""}.`,
    language: "Idioma",
    posted: "¿Aviso publicado en internet?",
    plain: "Revisiones sencillas del PDF",
    schoolCount: (n) => `${n} ${n === 1 ? "escuela" : "escuelas"}`,
    plainPassed: (passed) => `pasa ${passed} de 3`,
    webPage: "Página web",
    notChecked: "No revisado",
    noFile: "No se encontró archivo",
    pending: "Los conteos de idiomas del estado todavía no se han cargado, así que no puedo decir qué idiomas son obligatorios.",
  },
  found: {
    heading: "Lo que encontré",
    aiNote: "Algunas respuestas se apoyan en una etiqueta de IA. Cómo revisé esas está en la página Cómo funciona.",
  },
  checks: {
    heading: "Las tres revisiones sencillas del PDF",
    intro: "Un lector de pantalla necesita tres cosas de un PDF. Cada una es un sí o un no que puedo ver en el archivo:",
    items: [
      "Etiquetas, para que el texto se lea en el orden correcto.",
      "Un título, para que el archivo tenga un nombre que el lector de pantalla pueda decir.",
      "El idioma en que está escrito, para que se lea con la voz correcta.",
    ],
  },
  letter: {
    heading: "Una solicitud que puedes entregar",
    intro: "Entrégala en la oficina de la escuela o mándala por correo electrónico. Primero llena los espacios en blanco.",
    machineWords: "Traducción automática. El código revisó que use palabras comunes de este idioma. Ninguna persona ha revisado la redacción.",
    machineText: "Traducción automática. El código revisó que esté escrita en este idioma. Ninguna persona ha revisado la redacción.",
    others: "La misma solicitud en otros idiomas está en la página completa.",
  },
  source: {
    heading: "De dónde viene esto",
    checked: (date) => `Sitios web de los distritos revisados hasta el ${date}.`,
    counts: (year) => `Conteo de idiomas: Departamento de Educación de California, año escolar ${year}.`,
    rules: "La ley: Código de Educación de California, sección 48985, y Código de Reglamentos de California, título 5, sección 11316.",
    fullPage: "Cada archivo, imagen y enlace de este distrito:",
    madeUp: "Estos son datos de ejemplo inventados.",
  },
};
