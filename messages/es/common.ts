import type { Messages } from "../types";

export const common: Messages["common"] = {
  siteName: "Fair Notice",
  description:
    "Este sitio revisa si los distritos escolares de California publican los avisos para padres en los idiomas que hablan sus familias, y si un lector de pantalla puede leerlos.",
  skipLink: "Ir al contenido principal",
  tagline: "Avisos para padres en California, revisados distrito por distrito",
  navLabel: "Principal",
  menu: "Menú",
  nav: { home: "Buscar un distrito", languages: "Por idioma", method: "Cómo funciona", research: "Para investigadores" },
  switchLabel: "Idioma",
  notTheWholeStory: "Publicar en internet no es la única forma en que un distrito puede enviar los avisos.",
  swipeHint: "Desliza la tabla hacia un lado para ver todas las columnas.",
  share: {
    alt: "Fair Notice: cuántos de los idiomas requeridos tienen el aviso publicado en internet en los distritos escolares de California",
    found: (found, required) => `${found} de ${required}`,
    line: "idiomas requeridos: aviso encontrado en internet.",
    note: "Publicar en internet no es la única forma en que un distrito puede enviar el aviso.",
  },
  footer: {
    languageCounts: "Conteo de idiomas",
    languageSource: (madeUp, year) =>
      `${madeUp ? "Números inventados" : "Departamento de Educación de California"}, año escolar ${year}`,
    notLoaded: "Todavía no se ha cargado",
    websitesChecked: "Sitios web de los distritos revisados",
    download: "Descargar los datos (CSV)",
    published: "Datos publicados",
    dateRange: (from, to) => `del ${from} al ${to}`,
    madeUp: "Estos son datos de ejemplo inventados.",
    translationNote: "Traducción hecha con ayuda de IA y revisada por código. Ningún traductor profesional la ha revisado.",
  },
  sampleBanner: "Datos de ejemplo inventados. Estos distritos no son reales. La revisión real todavía se está preparando.",
  notFound: {
    title: "No se encontró la página",
    body: "Esa página o ese distrito no está en Fair Notice.",
    back: "Volver a la búsqueda",
  },
};
