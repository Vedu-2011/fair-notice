import type { Messages } from "../types";

export const languages: Messages["languages"] = {
  title: "Por idioma",
  noData:
    "Los idiomas que le tocan a cada distrito salen del conteo anual del estado sobre los idiomas que hablan los estudiantes. Esos conteos todavía no están cargados en esta versión, así que esta página no tiene nada que mostrar.",
  findDistrict: "Buscar un distrito",
  intro: (pct, year) => (
    <>
      A un distrito le toca un idioma cuando por lo menos una de sus escuelas tiene {pct}% o más de estudiantes que lo hablan
      {year ? ` (conteos del estado de ${year})` : ""}. Para cada idioma: a cuántos distritos les toca, y en cuántos encontré el
      aviso anual de los derechos de los padres en ese idioma en el sitio web del distrito.
    </>
  ),
  eachHeading: "Cada idioma",
  eachCaption: "Distritos a los que les toca cada idioma, y lo que encontré en sus sitios web",
  colLanguage: "Idioma",
  colDistrictsOwe: "Distritos a los que les toca",
  colStudents: "Estudiantes que lo hablan, en esas escuelas",
  barNote: (found, notFound, cantTell, pct, notChecked) => (
    <>
      La barra delgada debajo de cada idioma muestra los mismos tres conteos: {found}, {notFound} y {cantTell}. &quot;Estudiantes
      que lo hablan&quot; suma los estudiantes que aprenden inglés y los que ya lo hablan con fluidez, en las escuelas que llegan
      al {pct}%. El mandarín y el cantonés se cuentan juntos como chino, porque el aviso se escribe en chino.
      {notChecked ? ` Todavía no revisé ${notChecked}, así que los tres conteos de una fila pueden sumar menos que sus distritos.` : ""}
    </>
  ),
  pair: ["pareja de distrito e idioma", "parejas de distrito e idioma"],
  whichHeading: "Qué distritos",
  whichIntro: "Abra un idioma para ver todos los distritos a los que les toca y lo que encontré.",
  district: ["distrito", "distritos"],
  county: (county) => <>condado de {county}</>,
  countyHeading: "Por condado",
  countyIntro: (counties) => (
    <>
      {counties} por lo menos un distrito al que le toca un idioma además del inglés. Cada fila cuenta parejas de distrito e
      idioma: un distrito al que le tocan el español y el vietnamita cuenta dos veces.
    </>
  ),
  countyHas: ["condado tiene", "condados tienen"],
  countyCaption: "Parejas de idioma en cada condado, y lo que encontré",
  colCounty: "Condado",
  colDistrictsOweAny: "Distritos a los que les toca un idioma",
  colPairs: "Parejas de distrito e idioma",
  ofTotal: (a, b) => (
    <>
      {a} de {b}
    </>
  ),
  closing: (notTheWholeStory, notFound) => (
    <>
      {notTheWholeStory} &quot;{notFound}&quot; quiere decir que no lo encontré en el sitio web. El distrito todavía puede mandarlo
      en papel o por una aplicación.
    </>
  ),
};
