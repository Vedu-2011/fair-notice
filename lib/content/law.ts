// Law text copied word for word. Sources and dates are shown next to every quote on /method.

export const EC_48985 = {
  cite: "California Education Code § 48985",
  url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EDC&sectionNum=48985",
  /** Copied Dec 12, 2026 from california.public.law (a mirror of leginfo; it lists "updated Jul. 1, 2019"), because leginfo blocks scripts. */
  copiedFrom: "https://california.public.law/codes/education_code_section_48985",
  a: "(a) If 15 percent or more of the pupils enrolled in a public school that provides instruction in kindergarten or any of grades 1 to 12, inclusive, speak a single primary language other than English, as determined from the census data submitted to the department pursuant to Section 52164 in the preceding year, all notices, reports, statements, or records sent to the parent or guardian of any such pupil by the public school or school district shall, in addition to being written in English, be written in the primary language, and may be responded to either in English or the primary language.",
  c: "(c) Based on census data submitted to the department pursuant to Section 52164 in the preceding fiscal year, the department shall notify a school district, by August 1 of each year, of the schools within the school district, and the primary language other than English, for which the translation of documents is required pursuant to subdivision (a). The department shall make that notification using electronic methods.",
} as const;

export const CCR_11316 = {
  cite: "California Code of Regulations, title 5, § 11316",
  url: "https://www.law.cornell.edu/regulations/california/5-CCR-11316",
  text: "All notices and other communications to parents required or permitted by these regulations must be provided in English and in the parents' primary language to the extent required under Education Code section 48985.",
  history: "Amendment of section heading, section and NOTE filed 5-18-2018; operative 7-1-2018 (Register 2018, No. 20).",
} as const;

export const NOT_THE_WHOLE_STORY = "Posting online is not the only way a district can send notices.";

/**
 * Spanish versions for /es. These are NOT official: California publishes these laws in English only. Each Spanish quote is
 * shown with the official English text next to it (marked lang="en"). Written with AI help; no lawyer or translator checked them.
 */
export const LAW_ES = {
  ec48985: {
    cite: "Código de Educación de California, § 48985",
    a: "(a) Si el 15 por ciento o más de los alumnos inscritos en una escuela pública que enseña kínder o cualquier grado del 1 al 12, inclusive, hablan un mismo idioma principal que no es el inglés, según los datos del censo enviados al departamento conforme a la Sección 52164 el año anterior, todos los avisos, informes, declaraciones o expedientes que la escuela pública o el distrito escolar envíe al padre, la madre o el tutor de cualquiera de esos alumnos deberán estar escritos en inglés y también en el idioma principal, y se podrán contestar en inglés o en el idioma principal.",
    c: "(c) Según los datos del censo enviados al departamento conforme a la Sección 52164 en el año fiscal anterior, el departamento deberá avisar a cada distrito escolar, a más tardar el 1 de agosto de cada año, qué escuelas del distrito, y qué idioma principal que no es el inglés, requieren la traducción de documentos según la subdivisión (a). El departamento deberá dar ese aviso por medios electrónicos.",
  },
  ccr11316: {
    cite: "Código de Reglamentos de California, título 5, § 11316",
    text: "Todos los avisos y otras comunicaciones a los padres que exigen o permiten estos reglamentos deben darse en inglés y en el idioma principal de los padres, en la medida que lo exige la sección 48985 del Código de Educación.",
    history: "Enmienda del título de la sección, de la sección y de la NOTA presentada el 18 de mayo de 2018; vigente desde el 1 de julio de 2018 (Register 2018, No. 20).",
  },
} as const;
