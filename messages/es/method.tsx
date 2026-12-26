// Spanish words for the "How it works" page (/es/method). Written with AI help; code checks that the keys match English.
import type { Messages } from "../types";

/** The model and note names in the data files are English. These are the ones the data uses today. */
const MODEL_ES: Record<string, string> = {
  "claude-haiku (headless, subscription)": "claude-haiku",
  "claude-haiku (sample)": "claude-haiku (ejemplo)",
};
const NOTE_ES: Record<string, string> = {
  "language labels only": "solo clasificaciones de idioma",
  "Made-up sample count.": "Conteo de ejemplo inventado.",
  "It suggests each document's language, which code checks against the text. Where code could not tell, its answer on the kind of document or the school year is used. Code applies the same rules to every pair, but 6 of 803 answers would come out differently without an AI label, and each of those is marked. A second, separate AI reader re-checked a random sample of the labels; no trained person has checked them yet.":
    "Sugiere el idioma de cada documento, y el código lo compara con el texto. Cuando el código no pudo saberlo, se usa su respuesta sobre el tipo de documento o el año escolar. El código aplica las mismas reglas a cada combinación, pero 6 de 803 respuestas saldrían distintas sin una clasificación de la IA, y cada una está marcada. Un segundo lector de IA, separado, volvió a revisar una muestra al azar de las clasificaciones; ninguna persona capacitada las ha revisado todavía.",
};

export const method: Messages["method"] = {
  translationNote:
    "Traducción hecha con ayuda de IA y revisada por código. El código revisa que cada texto tenga su versión en español y que no quede texto en inglés en estas páginas. Ningún traductor profesional la ha revisado.",
  title: "Cómo funciona Fair Notice",
  steps: [
    "Contar los idiomas con los archivos del estado.",
    "Buscar en el sitio web de cada distrito.",
    "Probar cada PDF.",
  ],
  stepsLabel: "Los tres pasos",
  showRuleText: "Mostrar el texto exacto de las reglas",
  lead: "El código aplica las mismas reglas a cada respuesta. Un modelo de IA ayuda a ordenar archivos, y esta página dice dónde sus clasificaciones pueden cambiar una respuesta. Aquí están la ley, los cálculos, cómo busco los avisos y lo que esta revisión no puede ver.",
  aiField: {
    kind: "qué tipo de documento es",
    language: "su idioma",
    schoolYear: "su año escolar",
    containsNotice: "si un manual incluye el aviso de los derechos de los padres",
  },

  accuracy: {
    heading: "¿Qué tan seguido acierta?",
    intro: (scored) => (
      <>
        Escogí al azar {scored} combinaciones de distrito e idioma antes de revisar cualquiera de ellas. Dos agentes de IA separados
        (Claude Sonnet, no personas) revisaron cada combinación en el sitio web del distrito, sin ver mi respuesta. Cuando no
        estaban de acuerdo, un tercero decidió.
      </>
    ),
    morePair: "combinación más",
    morePairs: "combinaciones más",
    found: (yes, of) => <>Encontrado: acertó en {yes} de {of}</>,
    notChecked: (pairs) => <>No se pudo revisar {pairs}.</>,
    notFound: (no, of, pct) => <>No encontrado en internet: acertó en {no} de {of} ({pct})</>,
    noPairs: "sin combinaciones",
    notFoundBody: (yes, tail) => (
      <>
        En {yes}, los revisores sí encontraron el aviso. La mayoría estaba dentro de manuales, en Google Drive o en enlaces de
        traducción que mi herramienta de búsqueda no siguió.{tail}
      </>
    ),
    notFoundTail: (pairs) => ` No se pudo revisar ${pairs}.`,
    cantTell: (yes, of) => <>No se sabe: estaba publicado en {yes} de {of}</>,
    cantTellBody: (no, cantCheck) => (
      <>
        No estaba publicado en {no}; no se pudo revisar {cantCheck}. Así que «No se sabe» de verdad quiere decir
        que no lo sé.
      </>
    ),
    rescore: (fRight, fOf, nRight, nOf, pct) => (
      <>
        Después de arreglar las fallas que mostró esta revisión, volví a calificar las mismas combinaciones (no fue una prueba
        nueva a ciegas): Encontrado acertó en {fRight} de {fOf}; No encontrado en internet acertó en {nRight} de {nOf} ({pct}).
      </>
    ),
    fresh: (pairs, fRight, fOf, nRight, nOf, pct, nfAllSpanish) => (
      <>
        Luego hice una prueba nueva a ciegas con {pairs} combinaciones que los arreglos nunca vieron: Encontrado acertó en {fRight}{" "}
        de {fOf}; No encontrado en internet acertó en {nRight} de {nOf} ({pct}).
        {nfAllSpanish ? " Todas las combinaciones de No encontrado en internet en esa prueba eran de español." : ""} Confíe más en estos números que en la nueva calificación.
      </>
    ),
    closing:
      "Son muestras pequeñas, así que tome estos números como aproximados. «No encontrado en internet» es la respuesta más débil: puede pasar por alto un aviso que sí está publicado.",
    chart: {
      heading: "Las tres revisiones, una al lado de la otra",
      title: (verdict) => `Cuando dije «${verdict}», ¿cuántas veces acerté?`,
      testCol: "Revisión",
      rightCol: "Aciertos",
      first: "Primera prueba a ciegas",
      rescore: "Las mismas combinaciones, tras los arreglos",
      fresh: "Nueva prueba a ciegas",
      right: (right, of, pct) => `${right} de ${of} (${pct}%)`,
      note: "Solo cuento las combinaciones que los revisores pudieron decidir. La nueva calificación no fue a ciegas, así que la nueva prueba a ciegas es el número más justo.",
    },
  },

  law: {
    heading: "La ley",
    copiedNote:
      "El texto oficial en inglés se copió el 12 de diciembre de 2026 de california.public.law, que vuelve a publicar el texto oficial.",
    history: (h) => `Historial: ${h}`,
    officialLabel: "Traducción no oficial. El texto oficial está en inglés:",
    body: (pct) => (
      <>
        El aviso que busco es el aviso anual de los derechos de los padres que cada distrito envía al comienzo del año
        escolar (Código de Educación, § 48980). La § 48980 no dice nada sobre traducciones. La obligación de traducir viene de la
        § 48985(a): el aviso anual se envía a todas las familias, así que en una escuela que llega al {pct}%, es uno de los avisos
        que también deben estar en ese idioma. (El título 5 del Código de Reglamentos, § 11316, dice lo mismo para los avisos
        de las reglas del estado sobre estudiantes que aprenden inglés).
      </>
    ),
  },

  math: {
    heading: (pct) => <>Cómo se calcula el {pct}%</>,
    step1:
      "Para cada escuela, tomo los conteos del Departamento de Educación de California (CDE) de estudiantes según el idioma que hablan en casa.",
    step2:
      "Para un idioma, sumo los estudiantes que aprenden inglés y los que antes aprendían inglés o que ya lo dominan («fluent English proficient» en inglés, es decir, con dominio del inglés). El CDE cuenta los dos grupos según el idioma que se habla en casa.",
    step3: (pct) => (
      <>
        La ley dice «un solo idioma principal», así que la sigo al pie de la letra: cada idioma se cuenta solo. En
        una escuela, el mandarín y el cantonés se suman como chino solo cuando cada uno ya llega al {pct}% por sí mismo. Los
        archivos del CDE separan el mandarín y el cantonés, y la lista del propio distrito de Fremont coincidió con la mía (20 de
        20).
      </>
    ),
    step4: (pct) => (
      <>
        Divido entre el total de estudiantes inscritos en la escuela. Si el resultado es {pct}% o más, esa escuela debe traducir
        los avisos a ese idioma.
      </>
    ),
    step5:
      "Un distrito debe enviar el aviso en un idioma si por lo menos una de sus escuelas debe hacerlo. El aviso anual se envía a todas las familias, así que el distrito necesita la versión en ese idioma.",
    formula: (pct) => <>(estudiantes que aprenden inglés + con dominio del inglés) ÷ inscritos × 100 ≥ {pct}</>,
    year: (year) => <>Los conteos son del año escolar {year}. La ley usa el año anterior al envío del aviso.</>,
    notLoaded:
      "Los conteos de idiomas del estado todavía no están cargados en esta versión. Hasta que lo estén, el sitio muestra solo las revisiones para lectores de pantalla y no dice qué traducciones debe tener un distrito.",
  },

  find: {
    heading: "Cómo se buscan los avisos",
    madeUp: "El rastreador todavía se está construyendo. Por ahora el sitio muestra datos de ejemplo inventados.",
    step1:
      "Un rastreador visita el sitio web de cada distrito y sus páginas para padres, y usa el buscador del propio sitio.",
    step2:
      "Guarda cada enlace que parece ser el aviso anual, junto con la dirección y la fecha en que lo revisó.",
    step3:
      "El código lee el archivo y encuentra su idioma y su año escolar. Cuando el código no puede saberlo, un modelo de IA pequeño sugiere una respuesta (vea abajo).",
    step4: (
      <>
        Luego el código decide una de tres respuestas para cada idioma requerido: <strong>Encontrado</strong> (un aviso de
        2026-27 o 2025-26 en ese idioma), <strong>No encontrado en internet</strong> o <strong>No se sabe</strong>.
      </>
    ),
    step5: (
      <>
        Un <strong>Encontrado</strong> puede ser de dos tipos, y nunca los mezclo. <em>Abierto</em>: leí el archivo y encontré su
        idioma.{" "}
        <em>Solo el enlace</em>: no abrí el archivo (por la regla para robots del sitio, o porque es una página web), pero un
        enlace en la propia página del distrito dice el idioma y un año 2026-27 o 2025-26, en el texto del enlace o en el nombre
        del archivo. Solo el enlace es más débil, y la razón en cada página de distrito dice de qué tipo es.
      </>
    ),
    countsHeading: "Cómo encajan los números",
    countsIntro: "La página principal y esta página cuentan cosas distintas, así que los números no son iguales. Los dos son correctos.",
    everyFile: "Todos los archivos que encontré",
    districts: (n) => <><strong>{n}</strong> distritos en este conjunto de datos</>,
    withDocuments: (n) => <><strong>{n}</strong> de ellos tenían por lo menos un archivo para padres en su sitio web</>,
    documents: (n) => (
      <><strong>{n}</strong> archivos encontrados: avisos, manuales, procedimientos de quejas y otros, de cualquier año</>
    ),
    pdfs: (n) => <><strong>{n}</strong> PDF abiertos y revisados</>,
    robots: (n) => <><strong>{n}</strong> archivos que no abrí por la regla para robots que se explica abajo</>,
    other: (n) => <><strong>{n}</strong> más eran páginas web, o PDF que no se pudieron abrir</>,
    yearlyOnly: "Solo el aviso anual de los derechos de los padres (la página principal)",
    yearlyPdfs: (n) => <><strong>{n}</strong> PDF del aviso anual abiertos y revisados, de cualquier año</>,
    yearlyPlain: (all) => <><strong>{all}</strong> de ellos pasan las tres pruebas sencillas (etiquetas, título, idioma)</>,
    yearlyUa: (tested, passed) => (
      <><strong>{tested}</strong> se sometieron a la prueba completa PDF/UA (muy estricta), y <strong>{passed}</strong> la pasaron</>
    ),
    yearlyRobots: (n) => <><strong>{n}</strong> avisos anuales que no abrí por la regla para robots</>,
    yearlyCurrent: (n) => (
      <><strong>{n}</strong> distritos tienen un aviso de 2025-26 o 2026-27 (o un manual que lo incluye) que pude abrir</>
    ),
    robotsHeading: "La regla para robots",
    robotsBody: (marked) => (
      <>
        Algunos sitios web tienen un archivo robots.txt que les pide a los programas automáticos que no descarguen ciertos
        archivos. Yo lo respeto. Un archivo cubierto por esa regla sigue en la lista, con el texto del enlace y la página
        donde estaba, pero aparece marcado como «No revisado: el sitio les pidió a los robots que no lo descargaran.»{" "}
        {marked}{" "}
        El rastreador también espera un rato entre una visita y otra al mismo sitio.
      </>
    ),
    fileIs: "archivo está marcado",
    filesAre: "archivos están marcados",
    markedThatWay: (files) => `${files} así.`,
    noneMarked: "Ningún archivo de este conjunto de datos está marcado así.",
  },

  ai: {
    heading: "Lo que mide el código y lo que decidió la IA",
    table: {
      caption: "Quién decide cada paso",
      what: "Qué",
      who: "Quién decide",
      rows: (kindChanged, yearChanged, dependent, pairs) => [
        ["A qué distritos se les exige qué idiomas (el cálculo del 15%)", "El código, con los archivos del CDE"],
        ["Qué enlaces abrir y qué permite robots.txt", "El código"],
        ["Las revisiones para lectores de pantalla de cada PDF", "El código"],
        ["Si el texto trae el aviso de los derechos de los padres", "El código"],
        ["El idioma de un documento", "La IA lo sugiere; el código lo compara con el texto. Si no coinciden, la respuesta es «No se sabe»."],
        ["El tipo de documento (aviso, manual, otro)", `Primero el código. La respuesta de la IA se usa solo cuando el código dijo «otro» (${kindChanged} documentos).`],
        ["El año escolar de un documento", `Primero el código. La respuesta de la IA se usa solo cuando el código no encontró el año (${yearChanged} documentos).`],
        ["La respuesta para cada distrito e idioma", `El código, con las mismas reglas para cada combinación. ${dependent} de ${pairs} respuestas saldrían distintas sin una clasificación de la IA; cada una está marcada.`],
      ],
    },
    checked: (c) =>
      `Cómo revisé la IA: un segundo lector de IA, separado, volvió a leer ${c.read} documentos escogidos al azar que la primera IA había clasificado, sin ver sus respuestas. Cuando los dos dieron un idioma, coincidieron ${c.langAgree} de ${c.langOf} veces. Cuando los dos dieron un año escolar, ${c.yearAgree} de ${c.yearOf}. En el tipo de documento coincidieron solo ${c.kindAgree} de ${c.kindOf} veces (${c.kindPct}), así que esa es la clasificación más débil. Con las clasificaciones del segundo lector, cambian ${c.marked} de las ${c.dependent} respuestas marcadas${c.unmarked === 0 ? " y ninguna otra" : `, y también ${c.unmarked} sin marcar`}.${c.found === 0 ? " Ninguna respuesta «Encontrado» cambia." : ""} El segundo lector también es una IA, y ninguna persona capacitada ha revisado todavía estas clasificaciones. Ese es mi próximo paso.`,
    sure: {
      heading: "Qué tan seguro estoy",
      intro: (read, frame) =>
        `Para probar las clasificaciones de la IA, un segundo lector de IA (Claude Sonnet) volvió a leer ${read} documentos escogidos al azar entre los ${frame} que la primera IA (Claude Haiku) clasificó y de los que tengo una copia guardada. Recibió el mismo archivo con otras instrucciones, y nunca vio las respuestas del primer lector.`,
      cardsLabel: "Qué tan seguido los dos lectores de IA dieron la misma clasificación",
      language: "Idioma",
      year: "Año escolar",
      kind: "Tipo de documento",
      languageMain: (agree, of, kappa) =>
        `dieron el mismo idioma cuando los dos nombraron uno (${agree} de ${of}${kappa ? `, kappa ${kappa}` : ""}).`,
      languageAll: (pct, agree, of, kappa, english) =>
        `En los ${of} documentos es ${pct}% (${agree} de ${of}, kappa ${kappa}). La mayor parte de la diferencia son ${english} documentos en los que el primer lector dijo inglés y el segundo dijo que no podía saberlo.`,
      yearMain: (agree, of, kappa) =>
        `dieron el mismo año escolar, o estuvieron de acuerdo en que no había ninguno (${agree} de ${of}, kappa ${kappa}).`,
      yearBoth: (pct, agree, of) => `Cuando los dos nombraron un año: ${pct}% (${agree} de ${of}).`,
      kindMain: (agree, of, kappa) =>
        `dieron el mismo tipo: aviso anual, manual u otra cosa (${agree} de ${of}, kappa ${kappa}).`,
      kindWeak:
        "Esta es la clasificación débil. Por eso el código decide el tipo primero, y la respuesta de la IA se usa solo cuando el código dijo «otro».",
      kappa:
        "Kappa quita la coincidencia que dos lectores tendrían por pura suerte. 1 es perfecto y 0 es suerte. Más de 0.80 suele llamarse muy fuerte, de 0.61 a 0.80 fuerte, de 0.41 a 0.60 moderada.",
      swap: (read, marked, dependent, unmarked, found) =>
        `En una prueba de intercambio anterior con ${read} documentos, puse las clasificaciones del segundo lector en lugar de las del primero y volví a correr todo. Cambiaron ${marked} de las ${dependent} respuestas marcadas${unmarked === 0 ? " y ninguna otra" : `, y también ${unmarked} sin marcar`}.${found === 0 ? " Ninguna respuesta «Encontrado» cambió." : ""}`,
      limit:
        "El segundo lector también es una IA. Que dos IA coincidan muestra que las clasificaciones son estables, no que sean correctas. Ninguna persona capacitada ha revisado todavía estas clasificaciones. Ese es mi próximo paso.",
      more: "Las cuatro clasificaciones, con intervalos de confianza del 95%, en la página de investigación",
    },
    expertAttribution: (name, org) => `${name}, ${org} (correo electrónico que me envió el 17 de diciembre de 2026, citado con su permiso)`,
    expertsLink: "Lo que me dijeron los expertos, y lo que cambié",
    expertTranslationLabel: "En español (traducción mía, no del autor):",
    expertTranslation:
      "Algunas revisiones se pueden hacer con mucha confianza (como el nivel de lectura Flesch-Kincaid, o si una imagen tiene texto alternativo), mientras que otras son más subjetivas.",
    expertDid:
      "Por eso separé los dos tipos de trabajo. El código mide lo que se puede medir, como el nivel de lectura y las revisiones de PDF. Una IA solo sugiere clasificaciones, cada respuesta que cambiaría sin una de ellas está marcada, y un segundo lector de IA volvió a revisar una muestra al azar de esas clasificaciones.",
    body: "Los resultados los calcula el código, pero las clasificaciones de la IA pueden influir en ellos. Cuando el código no puede saber qué es un archivo por su nombre, el texto del enlace y la primera página, un modelo de IA pequeño sugiere una clasificación. La sugerencia queda guardada junto al archivo. Para el idioma, el código compara la sugerencia con el texto mismo; si no coinciden, la respuesta es «No se sabe». Para las otras clasificaciones (qué tipo de archivo es, su año escolar y si un manual incluye el aviso), el código no tiene con qué compararlas, así que usa la respuesta de la IA, y la página del distrito lo dice junto a ese archivo.",
    documentHas: "documento tiene",
    documentsHave: "documentos tienen",
    labeled: (docs, models) => (
      <>
        En este conjunto de datos, {docs} por lo menos una clasificación sugerida por la IA{models}. Cada uno de esos archivos lo dice
        en la página de su distrito.
      </>
    ),
    models: (list) => (list.length > 0 ? ` (modelo: ${list.map((m) => MODEL_ES[m] ?? m).join(", ")})` : ""),
    field: (label, n) => <>{label}: {n}</>,
    noneLabeled: "Ningún documento de este conjunto de datos tiene una clasificación sugerida por la IA.",
    item: "elemento",
    items: "elementos",
    run: (model, items, overridden, note) => (
      <>
        En la tanda de clasificaciones se usó {model} con {items}
        {overridden}.{note}
      </>
    ),
    overridden: (n) => `; el código cambió ${n} de sus clasificaciones`,
    note: (note) => (NOTE_ES[note] ? ` (${NOTE_ES[note]})` : <> (<span lang="en">{note}</span>)</>),
    model: (model) => MODEL_ES[model] ?? <span lang="en">{model}</span>,
    letters: (n) => (
      <>
        La carta para padres en cada página de distrito se escribió en inglés y se tradujo a máquina a {n} idiomas. El
        código revisa que cada versión esté en el idioma correcto. Ninguna persona ha revisado la redacción, y cada versión lo
        dice.
      </>
    ),
  },

  pdf: {
    heading: "La revisión para lectores de pantalla",
    intro: "Para cada aviso que es un PDF, empiezo con tres pruebas sencillas. Cada una cambia lo que oye quien usa un lector de pantalla:",
    check2:
      "Tiene etiquetas: está marcado como etiquetado y tiene un árbol de estructura, que le dice al lector de pantalla qué leer y en qué orden. Solo cuento los archivos que tienen las dos cosas.",
    check4: "Tiene un título, así que el lector de pantalla dice el título en lugar del nombre del archivo.",
    check3: "Dice en qué idioma está, para que el lector de pantalla use la voz correcta.",
    plainCounts: (pdfs, tagged, titled, lang, all) => (
      <>
        De los {pdfs} PDF del aviso anual de los derechos de los padres que abrí, {tagged} tienen etiquetas, {titled} tienen título y {lang} dicen
        en qué idioma están. <strong>{all} tienen las tres cosas.</strong>
      </>
    ),
    plainLimit:
      "Estas pruebas solo miran si el archivo tiene un título y un idioma, no si son correctos. Un título como el nombre de un archivo de Word también cuenta.",
    check1:
      "También reviso que tenga texto de verdad, no solo imágenes de las páginas. Un PDF pasa las revisiones básicas para lectores de pantalla solo si tiene texto de verdad y también etiquetas.",
    strict: (passed, tested) => (
      <>
        Después viene una prueba mucho más estricta, que aparece más pequeña en la página principal: veraPDF, un revisor gratuito y de código
        abierto, prueba cada PDF con PDF/UA-1, la norma internacional para PDF accesibles. Un archivo pasa solo si no rompe ninguna de las reglas
        que veraPDF puede probar por máquina. Pasan {passed} de {tested}. Un solo «pasa» o «no pasa» no puede mostrar qué archivos están
        cerca y cuáles están lejos. Las tres pruebas sencillas sí pueden.
      </>
    ),
    rulesHeading: "Las reglas que los archivos rompen más seguido",
    rulesIntro: (tested) => (
      <>
        De los {tested} PDF del aviso anual de los derechos de los padres que se sometieron a la prueba completa, estas son las reglas
        que más archivos rompen. Un archivo casi siempre rompe varias.
      </>
    ),
    ruleCount: (failing, tested) => <>{failing} de {tested} archivos:</>,
    veraRule: (rule, description) => (
      <>
        Regla {rule} de veraPDF: «<span lang="en">{description}</span>»
      </>
    ),
  },

  reading: {
    heading: "Qué tan difícil es leer el texto",
    p1: "Para cada PDF que abrí, cuento sus páginas y palabras a partir del texto del propio archivo. Para los archivos en inglés también calculo un grado escolar de Estados Unidos con la fórmula Flesch-Kincaid, que mira la longitud de las oraciones y las sílabas por palabra. El grado 13 o más es texto de nivel universitario. Para los archivos en español uso el índice Fernández-Huerta: un número del 0 al 100 donde un número más alto es más fácil. No es un grado, así que no lo muestro como uno. Los otros idiomas solo muestran las páginas.",
    p2: "Estas fórmulas son aproximadas. Las palabras legales son largas, así que el texto legal sale alto, y el resultado cubre todo el archivo, formularios incluidos. Léalo como «cómo se compara con una carta corta que se manda a casa», no como un grado exacto.",
  },

  design: {
    heading: "Cómo está hecho este sitio para que se pueda leer",
    font: "El texto principal usa Atkinson Hyperlegible Next, una fuente gratuita del Braille Institute hecha para personas con baja visión. Las letras que suelen parecerse, como la I mayúscula, la l minúscula y el número 1, se dibujan distintas a propósito. Los títulos usan Source Serif 4.",
    status:
      "Cada resultado está escrito con palabras. Su color y su pequeña forma (una palomita, un cuadro con una x, un círculo de línea punteada con un signo de pregunta) solo repiten la palabra, así que nada depende de ver el color.",
    tests:
      "Cada página tiene encabezados de verdad para lectores de pantalla. Unas pruebas automáticas revisan las páginas principales en tamaño de teléfono (375 píxeles de ancho) y de computadora: axe no encuentra problemas graves ni críticos, nada se desplaza hacia los lados con zoom al 200%, y se puede buscar y abrir un distrito usando solo el teclado.",
  },

  faq: {
    heading: "Preguntas frecuentes",
    items: (c) => [
      {
        q: "¿«No encontrado en internet» quiere decir que el distrito hizo algo mal?",
        a: <><strong>No.</strong> Publicarlo en internet no es la única forma de enviar un aviso. Un distrito puede enviarlo por correo, entregarlo en mano o enviarlo por una aplicación. «No encontrado en internet» solo quiere decir que no encontré el aviso en las páginas que revisé.</>,
      },
      {
        q: "¿Una persona revisó cada respuesta?",
        a: <><strong>No.</strong> Cada respuesta la produjo el código. Probé muestras con revisiones a ciegas, y quienes revisaron fueron agentes de IA, no personas. Ninguna persona capacitada ha revisado todavía estas respuestas. Ese es mi próximo paso.</>,
      },
      {
        q: "¿«No se sabe» es una falla del distrito?",
        a: <><strong>No.</strong> Quiere decir que mi herramienta no pudo decidir la respuesta, por ejemplo porque un sitio bloquea las revisiones automáticas. La página de cada distrito dice por qué.</>,
      },
      {
        q: "¿Una IA decide las respuestas?",
        a: <><strong>No.</strong> El código aplica las mismas reglas a cada respuesta. Un modelo de IA solo ayuda a clasificar algunos archivos, y {c.dependent} de {c.pairs} respuestas saldrían distintas sin una clasificación de la IA. Cada una está marcada en la página de su distrito.</>,
      },
      ...(c.notCrawled === null
        ? []
        : [{
            q: "¿Aparecen todos los distritos a los que se les exige otro idioma?",
            a: <><strong>No.</strong> {c.owing} distritos de California tienen una escuela donde el 15% o más de los estudiantes hablan un mismo idioma que no es el inglés. No revisé {c.notCrawled} de ellos, así que no aparecen aquí.</>,
          }]),
      {
        q: "¿Puedo reutilizar los datos?",
        a: <><strong>Sí.</strong> Todos los archivos se pueden descargar gratis. <a href="#data-heading" className="text-primary underline">Vea las descargas más abajo.</a></>,
      },
    ],
  },

  corrections: {
    heading: "Lo que cambié después de revisar",
    intro: "Revisar mi propio trabajo cambió mis respuestas. Esto fue lo que cambió y cuándo.",
    caption: "Lo que cambié después de revisar, por fecha",
    cols: { date: "Fecha", found: "Lo que encontré", changed: "Lo que cambié" },
    law: {
      date: "13 de diciembre de 2026",
      found: "Había citado la ley equivocada para la regla de traducción. La ley del aviso anual (Código de Educación 48980) no dice nada sobre el idioma.",
      changed: "Ahora el sitio dice que la regla de traducción es el Código de Educación 48985, y que el 48980 es solo el aviso que busco.",
    },
    first: {
      date: "14 de diciembre de 2026",
      found: (wrong, settled) => <>Mi primera prueba a ciegas: «No encontrado en internet» estuvo equivocado {wrong} de {settled} veces que quienes revisaron pudieron decidir. La mayoría de los errores fueron en manuales, archivos de Google Drive y enlaces de traducción que mi herramienta de búsqueda no siguió.</>,
      changed: "Enseñé a la herramienta de búsqueda a seguir los enlaces de traducción, leer manuales largos, leer los títulos de los archivos de Google Drive y usar el año escolar que aparece en un encabezado. Luego volví a revisar esos distritos.",
    },
    crawler: {
      date: "17 de diciembre de 2026",
      found: "Después de esos arreglos, una revisión del código mostró que la herramienta de búsqueda le prestaba las palabras de un encabezado a enlaces que no tenían nada que ver, como un folleto bajo «Avisos anuales».",
      changed: (now, before) => <>Ahora los encabezados prestan solo su año escolar. Volví a revisar y a publicar. Con las dos rondas de arreglos, del 15 al 18 de diciembre: {now} (antes: {before}).</>,
    },
    fresh: {
      date: "17 de diciembre de 2026",
      found: (wrong, settled, pct) => <>Una prueba nueva a ciegas, con combinaciones que los arreglos nunca vieron: «No encontrado en internet» seguía equivocado {wrong} de {settled} veces que quienes revisaron pudieron decidir ({pct}).</>,
      changed: "Publico el número de la prueba nueva, no el mejor de la muestra anterior. «No encontrado en internet» solo quiere decir que mi herramienta de búsqueda no lo encontró.",
    },
    ai: {
      date: "17 de diciembre de 2026",
      found: (dependent, pairs, changed, others) => (
        <>Revisé cuánto dependen las respuestas de la IA. {dependent} de {pairs} respuestas saldrían distintas sin una clasificación de la IA. Con las clasificaciones de un segundo lector de IA, cambiaron {changed} de esas {dependent}{others === 0 ? " y ninguna otra" : `, y también ${others} sin marcar`}.</>
      ),
      changed: (dependent, mark) => <>Cada una de las {dependent} está marcada en la página de su distrito: «{mark}».</>,
    },
    secondLook: {
      date: "25 de diciembre de 2026",
      found: (checked) => (
        <>Revisores de IA volvieron a mirar las {checked} respuestas «No encontrado en internet», y dos estaban equivocadas. El aviso en español de Saugus Union está en los sitios web de dos de sus escuelas. El aviso en español de Los Angeles County Office of Education está en su página de escuelas. Mi revisión del 17 de diciembre ya había detectado ese segundo error, y yo no lo había corregido. Ninguna persona ha revisado estas dos.</>
      ),
      changed: (now, before) => <>Las dos respuestas ahora dicen Encontrado, con enlaces a los archivos. Los números ahora son: {now} (antes: {before}).</>,
    },
  },

  data: {
    heading: "Descargar los datos",
    intro: "Todo lo que encontré se puede reutilizar gratis. Viene de los archivos del CDE y de los sitios web de los distritos. El diccionario de datos explica cada columna.",
    notes: [
      "una fila por distrito e idioma",
      "las mismas filas, con la lista de evidencias",
      "una fila por distrito",
      "una fila por cada documento que encontré",
      "qué significa cada columna (en inglés)",
    ],
    note: "Estos archivos no tienen texto de PDF, nombres de empleados, correos electrónicos ni teléfonos.",
  },

  limits: {
    heading: "Lo que esta revisión no puede ver",
    notWholeStory: (lead) => (
      <>
        {lead} Los distritos también envían avisos por correo, los entregan en mano o los mandan por aplicaciones. Fair Notice
        solo ve sitios web.
      </>
    ),
    notFound:
      "«No encontrado en internet» quiere decir que no lo encontré en las páginas que revisé. No quiere decir que el distrito haya hecho algo mal.",
    blocked: "Algunos sitios bloquean las revisiones automáticas. Esos aparecen como «No se sabe».",
    lastYear: (pct) => (
      <>La lista del {pct}% usa los conteos del año pasado. Una escuela cerca del {pct}% puede quedar por encima o por debajo.</>
    ),
    fourChecks:
      "Pasar las tres pruebas sencillas y la de texto de verdad no demuestra que un archivo sea totalmente accesible. No pasarlas quiere decir que un lector de pantalla probablemente tendrá problemas.",
    vera: "Ni siquiera veraPDF puede revisar todo lo que pide PDF/UA, como el orden de lectura, si las tablas están bien marcadas o si el texto alternativo de las imágenes es correcto. Para eso, una persona todavía tiene que leer el archivo. El número de reglas que un archivo no cumple no es un puntaje de accesibilidad.",
    boundaries:
      "Los límites de cada escuela y los estudiantes que se cambian de escuela hacen difícil un conteo exacto. Los conteos vienen de los archivos del estado, así que una escuela cerca de la línea puede estar en realidad del otro lado.",
    robots:
      "Los archivos cubiertos por el robots.txt de un sitio no se descargan, así que les faltan las revisiones para lectores de pantalla.",
    older:
      "Un aviso anterior a 2025-26 no cuenta como Encontrado. Puede que un distrito tenga uno más nuevo que yo no encontré.",
  },
};
