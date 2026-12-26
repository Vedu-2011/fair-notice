import type { Messages } from "../types";

export const languages: Messages["languages"] = {
  title: "Por idioma",
  noData:
    "Los idiomas que se le exigen a cada distrito salen del conteo anual del estado sobre los idiomas que hablan los estudiantes. Esos conteos todavía no están cargados en esta versión, así que esta página no tiene nada que mostrar.",
  findDistrict: "Buscar un distrito",
  intro: (pct, year) => (
    <>
      A un distrito se le exige un idioma cuando por lo menos una de sus escuelas tiene el {pct}% o más de estudiantes que hablan ese idioma
      {year ? ` (conteos del estado de ${year})` : ""}. Para cada idioma: a cuántos distritos se les exige, y en cuántos encontré el
      aviso anual de los derechos de los padres en ese idioma en el sitio web del distrito o de una de sus escuelas.
    </>
  ),
  eachHeading: "Cada idioma",
  eachCaption: "Distritos a los que se les exige cada idioma, y lo que encontré en sus sitios web",
  colLanguage: "Idioma",
  colDistrictsOwe: "Distritos a los que se les exige",
  colStudents: "Estudiantes que lo hablan, en esas escuelas",
  barNote: (found, notFound, cantTell, pct, notChecked) => (
    <>
      La barra delgada debajo de cada idioma muestra los mismos tres conteos: {found}, {notFound} y {cantTell}. «Estudiantes
      que lo hablan» suma los estudiantes que aprenden inglés y los que ya lo hablan con fluidez, en las escuelas que llegan
      al {pct}%. El mandarín y el cantonés se cuentan juntos como chino, porque el aviso se escribe en chino.
      {notChecked ? ` Todavía no revisé ${notChecked}, así que los tres conteos de una fila pueden sumar menos que sus distritos.` : ""}
    </>
  ),
  pair: ["combinación de distrito e idioma", "combinaciones de distrito e idioma"],
  whichHeading: "Qué distritos",
  whichIntro: "Abra un idioma para ver todos los distritos a los que se les exige y lo que encontré.",
  district: ["distrito", "distritos"],
  county: (county) => <>condado de {county}</>,
  countyHeading: "Por condado",
  countyIntro: (counties) => (
    <>
      {counties} por lo menos un distrito al que se le exige un idioma además del inglés. Cada fila cuenta combinaciones de distrito e
      idioma: un distrito al que se le exigen el español y el vietnamita cuenta dos veces.
    </>
  ),
  countyHas: ["condado tiene", "condados tienen"],
  countyCaption: "Combinaciones de distrito e idioma en cada condado, y lo que encontré",
  colCounty: "Condado",
  colDistrictsOweAny: "Distritos a los que se les exige algún idioma",
  colPairs: "Combinaciones de distrito e idioma",
  ofTotal: (a, b) => (
    <>
      {a} de {b}
    </>
  ),
  closing: (notTheWholeStory, notFound) => (
    <>
      {notTheWholeStory} «{notFound}» quiere decir que no lo encontré en el sitio web. El distrito todavía puede enviarlo
      en papel o por una aplicación.
    </>
  ),
};
