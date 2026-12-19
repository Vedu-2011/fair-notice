// Spanish words for the research page (/es/research). Written with AI help; code checks that the keys match English.
import type { Messages } from "../types";

export const research: Messages["research"] = {
  translationNote:
    "Traducción hecha con ayuda de IA y revisada por código. El código revisa que cada texto tenga su versión en español y que no quede texto en inglés en estas páginas. Ningún traductor profesional la ha revisado.",
  title: "Fair Notice para investigadores",
  lead: "Soy un estudiante de secundaria y trabajo solo. Escribí esta página para que un investigador pueda ver qué medí, cómo lo medí, qué tan seguro estoy y qué no pude responder. Todo lo que aparece aquí se puede comprobar con archivos que se pueden descargar.",
  contentsLabel: "En esta página",
  contents: {
    question: "La pregunta",
    measured: "Cómo se midió",
    sure: "Qué tan seguro estoy",
    experts: "Lo que me dijeron los expertos",
    limits: "Límites",
    open: "Preguntas abiertas que un estudio podría probar",
    elsewhere: "¿Podría funcionar en otros lugares?",
    use: "Usar los datos",
  },
  madeUp: "Estos son datos de ejemplo inventados, así que los números de abajo no son resultados reales. Los números reales están en el sitio en vivo.",

  question: {
    heading: "La pregunta",
    body: "El Código de Educación de California, sección 48985, dice que cuando el 15% o más de los estudiantes de una escuela hablan un mismo idioma que no es el inglés, los avisos que la escuela o el distrito envían a sus padres también deben estar escritos en ese idioma. Cada año los distritos también deben entregar a los padres un aviso grande, la Notificación Anual de los Derechos de los Padres (Código de Educación, sección 48980). Mi pregunta es limitada y se puede comprobar: para cada escuela e idioma que llega al 15%, ¿el aviso anual de ese distrito está publicado en su propio sitio web en ese idioma, y puede un lector de pantalla leer el archivo?",
    notAsking: "No pregunto si un distrito cumple con la ley. Publicar en internet no es la única forma de enviar un aviso, así que una copia que falta no prueba que no se avisó a los padres.",
    before: (): string =>
      "Alguien ya hizo una versión de esta pregunta. En 2006 la Auditoría del Estado encuestó a las escuelas y encontró traducciones al español en el 91% de los avisos sobre los que las escuelas respondieron, pero solo en el 54% para mandarín y el 48% para hmong. Fue una encuesta sobre los avisos de ese año, no un conteo de lo que está publicado hoy.",
    auditorLink: "Informe 2005-137 de la Auditoría del Estado de California (2006)",
  },

  measured: {
    heading: "Cómo se midió",
    intro: "El código decide cada respuesta. Un modelo de IA solo propone clasificaciones para los pocos documentos que el código no puede resolver.",
    steps: {
      owe: (year: string, schools: string | null, pairs: string | null): string =>
        `Quién debe qué idioma. Uso tres archivos del Departamento de Educación de California (CDE) del año escolar ${year}: estudiantes que aprenden inglés por escuela, estudiantes con dominio fluido del inglés por escuela y la matrícula del Día del Censo. Un idioma cuenta para una escuela cuando los estudiantes que lo hablan son el 15% o más de la matrícula, sumando los que aprenden inglés y los de dominio fluido. ${
          schools && pairs ? `${schools} escuelas llegan a ese 15% en al menos un idioma, que son ${pairs} combinaciones de distrito e idioma.` : ""
        }`.trim(),
      check:
        "Comprobar las cuentas. Comparé mis conteos con la tabla de umbrales que publica el Distrito Escolar Unificado de Fremont: 20 de 20 escuelas e idiomas de su lista coincidieron exactamente con los míos.",
      crawl: (from: string, to: string, districts: string | null): string =>
        `Dónde publica cada distrito. Un rastreador que escribí lee el sitio web de cada distrito${districts ? ` (${districts} distritos)` : ""} entre el ${from} y el ${to}. Respeta el archivo robots.txt de cada sitio y guarda, para cada documento, el enlace, la fecha en que lo vi y cómo lo encontré.`,
      read: (labeled: string | null, dependent: string | null, pairs: string | null): string =>
        `Qué es cada documento. El código lee primero el texto: idioma, tipo de documento y año escolar. ${
          labeled ? `Cuando el código no pudo resolverlo, un modelo de IA (Claude Haiku) propuso una clasificación para ${labeled} documentos, y el código la comparó con el texto.` : ""
        } ${
          dependent && pairs ? `${dependent} de ${pairs} respuestas saldrían distintas sin una clasificación de la IA, y cada una está marcada en su página.` : ""
        }`.replace(/\s+/g, " ").trim(),
      verdict:
        "El resultado. Para cada distrito e idioma: Encontrado (hay un aviso de un año escolar vigente publicado), No encontrado en internet (encontré un aviso vigente en inglés pero ninguno en ese idioma) o No se sabe (no hay suficiente para decir). Nunca digo que un distrito rompió la ley.",
      pdf: "Si un lector de pantalla puede leerlo. Para cada aviso anual en PDF anoto si está etiquetado, si tiene texto real, si indica su idioma y si tiene título, y paso el verificador veraPDF para la norma PDF/UA-1.",
    },
    sourcesHeading: "Fuentes",
    sourceYear: (year: string): string => `año escolar ${year}`,
    links: {
      ec48985: "Código de Educación 48985 (la regla del 15%)",
      ec48980: "Código de Educación 48980 (el aviso anual)",
      ccr11316: "5 CCR 11316 (la misma regla para los avisos a familias de estudiantes que aprenden inglés)",
      vera: "veraPDF (verificador de PDF/UA)",
    },
    sourcesNote:
      "Las páginas de la ley son los sitios oficiales; las notas de docs/SOURCES.md dicen qué texto leí en una copia y cuándo. La página de datos del CDE está detrás de una verificación contra robots, así que descargué sus archivos a mano en un navegador.",
    methodLink: "El método completo, paso a paso",
  },

  sure: {
    heading: "Qué tan seguro estoy",
    intro:
      "Probé mis respuestas contra lo que vería una persona en el sitio web del distrito. Los verificadores son agentes de IA, no personas, y las muestras se sacan a propósito con muchas combinaciones No encontrado en internet, así que cada porcentaje de abajo es de un solo resultado, no de todos juntos.",
    cols: { verdict: "Resultado", right: "Correctos, de los resueltos", share: "Porcentaje", range: "Rango al 95%" },
    ofText: (right: string, of: string): string => `${right} de ${of}`,
    rangeNote: "Los rangos son rangos de Wilson al 95%. Una muestra pequeña da un rango amplio.",
    fresh: (pairs: string): string =>
      `Prueba nueva, 17 de diciembre. ${pairs} combinaciones que mis arreglos nunca habían visto, sacadas antes de que alguien las revisara. Dos verificadores de IA separados miraron el sitio de cada distrito sin ver mi respuesta, y un tercero resolvió los desacuerdos.`,
    freshFound: (right: string, of: string, pct: string, low: string, high: string): string =>
      `Encontrado: correcto en ${right} de ${of} combinaciones que los verificadores pudieron resolver (${pct}%, rango de ${low}% a ${high}%).`,
    freshNotFound: (right: string, of: string, pct: string, low: string, high: string, wrong: string): string =>
      `No encontrado en internet: correcto en ${right} de ${of} (${pct}%, rango de ${low}% a ${high}%). Eso quiere decir que ${wrong} sí estaban publicados y yo no los encontré.`,
    freshSpanish: "Todas las combinaciones No encontrado en internet de esta prueba eran de español, así que no dice nada sobre los otros idiomas.",
    first: (pairs: string, foundRight: string, foundOf: string, nfRight: string, nfOf: string): string =>
      `Primera prueba, 14 de diciembre, antes de arreglar el rastreador. ${pairs} combinaciones. Encontrado fue correcto en ${foundRight} de ${foundOf}. No encontrado en internet fue correcto en ${nfRight} de ${nfOf}. Arreglé lo que pude y luego hice la prueba nueva de arriba, porque la primera muestra era la que me había enseñado.`,
    ai: (read: string, langAgree: string, langOf: string, yearAgree: string, yearOf: string, kindAgree: string, kindOf: string): string =>
      `Las clasificaciones de la IA. Un segundo lector de IA que nunca vio las respuestas del primero volvió a leer ${read} documentos clasificados. Coincidió en el idioma en ${langAgree} de ${langOf} documentos donde ambos dieron respuesta, en el año escolar en ${yearAgree} de ${yearOf}, y en el tipo de documento solo en ${kindAgree} de ${kindOf}. El tipo de documento es la clasificación débil.`,
    rigorHeading: "La revisión más grande, al azar",
    rigorIntro: (read: string, frame: string): string =>
      `Un segundo lector de IA (Claude Sonnet) volvió a leer ${read} documentos sacados al azar de los ${frame} que clasificó la primera IA (Claude Haiku). Nunca vio las respuestas del primer lector y tenía otras instrucciones. Los idiomas poco comunes tuvieron más peso, así que estos porcentajes describen esta muestra, no todos los documentos.`,
    rigorCols: { label: "Qué se clasificó", all: "Misma respuesta, todos los documentos", range: "Rango al 95%", kappa: "Kappa", both: "Misma respuesta cuando ambos dieron una" },
    rigorFields: { language: "Idioma", schoolYear: "Año escolar", kindOfDocument: "Tipo de documento", holdsParentRightsNotice: "Contiene el aviso de derechos de los padres" },
    rigorCaption: (read: string): string => `Coincidencia entre los dos lectores de IA en ${read} documentos`,
    rigorCell: (agree: string, of: string, pct: string): string => `${agree} de ${of} (${pct}%)`,
    rigorKappa: "Kappa quita la coincidencia que dos lectores tendrían por pura suerte. Más de 0.80 suele llamarse muy fuerte, de 0.61 a 0.80 fuerte, de 0.41 a 0.60 moderada.",
    rigorEnglish: (n: string): string =>
      `La coincidencia en el idioma parece baja en general sobre todo por una cosa: en ${n} documentos el primer lector dijo inglés y el segundo lector no quiso decirlo. Cuando ambos dieron un idioma, coincidieron casi siempre.`,
    rigorText: (langN: string, langFirst: string, langSecond: string, yearN: string, yearFirst: string, yearSecond: string): string =>
      `Una revisión simple con código. En ${langN} documentos donde el propio texto dice el idioma, el primer lector coincidió con el texto el ${langFirst}% de las veces y el segundo el ${langSecond}%. En ${yearN} documentos donde el texto dice un año escolar, coincidieron el ${yearFirst}% y el ${yearSecond}%.`,
    swap: (changed: string, pairs: string, marked: string, dependent: string, foundChanged: string): string =>
      `Prueba de intercambio. Cuando puse las clasificaciones del segundo lector en lugar de las del primero y volví a correr todo, ${changed} de ${pairs} respuestas cambiaron. ${marked} de esas ${changed} estaban entre las ${dependent} que ya había marcado como dependientes de una clasificación de IA. ${foundChanged} de los cambios tenían que ver con una respuesta Encontrado.`,
    validation: {
      heading: "Una revisión nueva de 120 respuestas",
      intro: (n: string, found: string, nf: string, ct: string): string =>
        `El 19 de diciembre saqué ${n} respuestas al azar de los resultados publicados, repartidas por veredicto: ${found} Encontrado, ${nf} No encontrado en internet (son todas las que hay) y ${ct} No se sabe. Para cada una, un lector de IA nuevo (Claude Haiku) que nunca vio mi respuesta fue al sitio del distrito y buscó un aviso de 2025-26 o 2026-27 en ese idioma. Solo podía navegar con una herramienta que respeta robots.txt y se detiene a las 15 páginas. Un programa también volvió a abrir cada archivo al que apuntan mis respuestas Encontrado.`,
      caption: (n: string): string => `Lector contra mi respuesta publicada, ${n} combinaciones`,
      cols: { verdict: "Mi respuesta", agree: "El lector coincide", disagree: "El lector no coincide", unsettled: "El lector no pudo decidir", precision: "El lector coincide, de las que se decidieron", range: "Rango al 95%" },
      rowFoundOpened: "Encontrado, contando solo archivos que el lector abrió",
      cell: (right: string, of: string, pct: string): string => `${right} de ${of} (${pct}%)`,
      foundNote: (listed: string, agree: string): string =>
        `De las ${agree} respuestas Encontrado en que el lector coincidió, ${listed} se apoyan en una página del distrito que lista el archivo con el idioma y el año en el título, mientras robots.txt impidió al lector abrirlo. La última fila cuenta solo archivos que el lector abrió y que mi programa volvió a abrir.`,
      notFoundNote: (nf: string): string =>
        `Se revisaron las ${nf} respuestas No encontrado en internet, así que este rango es solo una guía aproximada de qué tan segura es la revisión del lector. No viene de un muestreo.`,
      cantTell: (yes: string, opened: string, settled: string, pct: string, low: string, high: string, unsure: string): string =>
        `No se sabe: de ${settled} que el lector pudo decidir, encontró un aviso vigente publicado en ${yes} (${pct}%, rango de ${low}% a ${high}%). En ${opened} de ellas abrió el archivo y mi programa volvió a abrirlo. Las demás son archivos que una página del distrito lista, pero robots.txt impidió al lector abrirlos. No pudo decidir ${unsure}. Una respuesta «No se sabe» puede esconder un aviso publicado.`,
      disagreements: (missed: string, wrong: string, missedNf: string, open: string): string =>
        `Revisé cada desacuerdo en Encontrado y No encontrado en internet. ${missed} fueron casos en que el lector no vio un archivo que mi programa pudo volver a abrir, ${wrong} parece un error mío (un manual de transporte en español que mis reglas de frases marcaron como el aviso), ${missedNf} es un aviso en español para las escuelas propias de una oficina del condado que mi respuesta no contó (es cuestión de criterio), y ${open} no se pudo decidir. No cambié ninguna respuesta publicada. Están en la lista de docs/VALIDATION-R2.md.`,
      limits: "El lector es una IA, no una persona, y solo tiene 15 páginas. Un No de su parte significa que no encontró un aviso, no que no exista. Ninguna persona capacitada ha revisado todavía estas respuestas.",
    },
    noHuman:
      "Ninguna persona capacitada ha codificado todavía ninguna de estas respuestas. Ese es el siguiente paso más útil, y es una de las preguntas abiertas de abajo.",
    notRunYet: "En esta copia del sitio no hay resultados de pruebas cargados.",
    docs: "Cada error y su razón están escritos en docs/ACCURACY.md y docs/RIGOR.md.",
  },

  experts: {
    heading: "Lo que me dijeron los expertos, y lo que cambié",
    intro:
      "Les escribí a investigadores que estudian las escuelas, el acceso en otros idiomas y los PDF accesibles, y les mandé este sitio. Sus consejos cambiaron cómo mido y cómo presento los resultados. Solo nombro y cito a la única persona que me dio permiso. A las demás las describo por su campo. Ninguna de estas personas revisó mis datos ni respalda Fair Notice. Cualquier error es mío.",
    kimmonsAdvice:
      "Kimmons también me dijo que volviera a revisar una muestra al azar de todo lo que decide una IA, y que fuera humilde al presentar resultados de IA.",
    kimmonsChanged: (read) =>
      `Lo que cambié: el código mide lo que se puede medir (qué idiomas debe una escuela, el nivel de lectura, las revisiones de PDF). Una IA solo sugiere etiquetas, y cada respuesta que cambiaría sin una etiqueta de IA está marcada. Después, un segundo lector de IA volvió a revisar ${read ? `${read} documentos elegidos al azar, y la sección de arriba muestra con qué frecuencia los dos coincidieron.` : "una muestra al azar de esas etiquetas."}`,
    saidLabel: "Lo que me dijeron:",
    changedLabel: "Lo que cambié:",
    others: [
      {
        who: "Docente de política educativa en una universidad",
        said: "Tanto los estudiantes que todavía están aprendiendo inglés como los que ya lo hablan con fluidez cuentan para el 15%. Los límites de cada escuela y los estudiantes que se cambian de escuela hacen difícil un conteo exacto.",
        changed: "Así ya contaba yo, por eso el conteo no cambió. Agregué los límites escolares y los cambios de escuela a los límites de la página Método.",
      },
      {
        who: "Especialista en las normas de accesibilidad de PDF",
        said: "Los peores problemas para quienes usan un lector de pantalla son los archivos sin texto de verdad, un orden de lectura equivocado, la falta de estructura, y tablas, imágenes, formularios y enlaces sin marcar. veraPDF no puede revisar la mayoría de estas cosas. Contar las reglas que no se cumplen no da una puntuación de accesibilidad.",
        changed: "La página Método ahora dice lo que veraPDF no puede revisar, como el orden de lectura, las tablas y si el texto alternativo es correcto, y que el número de reglas que no se cumplen no es una puntuación.",
      },
      {
        who: "Especialista en políticas de acceso en otros idiomas",
        said: "El aviso debería estar en internet, pero un distrito puede ponerlo dentro de un manual o un calendario, o solo en los sitios web de sus escuelas.",
        changed: "Es una razón más por la que «No encontrado en internet» no es una prueba. Mi siguiente paso es revisar también los sitios web de las escuelas, no solo los de los distritos.",
      },
    ],
    plainChecks:
      "Por qué el sitio empieza con tres revisiones sencillas de PDF (tiene etiquetas, tiene título, tiene el idioma marcado) y muestra la prueba completa de PDF/UA en segundo lugar: PDF/UA es una exigencia muy alta que pocos archivos cumplen, así que pasar o no pasar dice poco sobre qué archivos puede usar un lector de pantalla. Unas pocas revisiones clave dicen más. Lectura de fondo:",
    thanks: "Gracias a cada especialista que se tomó el tiempo de contestarle a un estudiante de secundaria.",
  },

  limits: {
    heading: "Límites",
    items: {
      online: "Publicado en internet no es lo mismo que enviado a casa. Los distritos también envían avisos por correo, los entregan en mano o los mandan por aplicaciones. Yo solo veo sitios web.",
      robots: (files: string | null): string =>
        `Algunos sitios piden a los robots que no abran sus archivos${files ? `: ${files} documentos no se abrieron por esa razón` : ""}. Lo respeté, así que esos PDF no tienen las pruebas de lector de pantalla, y algunas respuestas son No se sabe.`,
      recall: (pct: string | null): string =>
        `No encontrado en internet quiere decir que mi rastreador no lo encontró${pct ? `; en la prueba nueva, cerca del ${pct}% de las combinaciones resueltas con esa respuesta sí estaban publicadas` : ""}. Los archivos en Google Drive o dentro de manuales largos son los errores más comunes.`,
      secondReader: "El segundo lector y los verificadores de las pruebas son IA, no codificadores humanos capacitados.",
      year: (year: string): string =>
        `Mi lista del 15% usa los archivos del CDE de ${year}. La ley dice que se usen los datos del censo del año anterior, así que una escuela cerca del 15% puede quedar del otro lado de la línea.`,
      notCrawled: (n: string, of: string): string => `No rastreé ${n} de los ${of} distritos que deben algún idioma.`,
      older: "Un aviso anterior a 2025-26 no cuenta como Encontrado. Puede que el distrito tenga uno más nuevo que yo no encontré.",
    },
  },

  open: {
    heading: "Preguntas abiertas que un estudio podría probar",
    intro: "Estas son las preguntas que no puedo responder solo, y lo que haría falta para cada una. Ninguna tiene respuesta en mis datos.",
    needs: "Hace falta:",
    questions: [
      {
        q: "¿Los distritos que publican un aviso traducido en internet también lo envían a casa?",
        needs: "Registros del distrito (una solicitud de registros públicos) o una encuesta corta a los padres. Mis datos solo muestran lo que está publicado.",
      },
      {
        q: "¿Qué tan seguido coinciden codificadores humanos capacitados con las clasificaciones de la IA y con mis resultados?",
        needs: "Dos o más codificadores bilingües que clasifiquen una muestra al azar, y después medidas de acuerdo como la kappa de Cohen. Esto reemplazaría al segundo lector de IA.",
      },
      {
        q: "¿Cuánto de No encontrado en internet es algo que mi rastreador no ve?",
        needs: "Un segundo método independiente, como personas que revisen los mismos distritos o un rastreador distinto, comparados combinación por combinación.",
      },
      {
        q: "¿Los PDF etiquetados funcionan de verdad con un lector de pantalla como NVDA o VoiceOver?",
        needs: "Personas ciegas o con baja visión que usen avisos reales. veraPDF revisa la estructura del archivo; no puede decir si el archivo se puede usar.",
      },
      {
        q: "¿El aviso traducido es tan difícil de leer como el de inglés?",
        needs: "Una medida de nivel de lectura para cada idioma. Yo medí solo el inglés, y otro idioma necesita un método que le quede bien.",
      },
      {
        q: "¿Cambia lo que se publica con el paso de un año?",
        needs: "El mismo rastreo repetido el próximo año escolar. Mi rastreador, sus fechas y los archivos de datos son el punto de partida.",
      },
      {
        q: "¿Cuántas familias hablan un idioma que nunca llega al 15% en una sola escuela pero es común en todo un distrito?",
        needs: "Los mismos archivos del CDE con la cuenta sumada por distrito. La línea de la ley es por escuela, así que este vacío no aparecería en mis resultados.",
      },
    ],
  },

  elsewhere: {
    heading: "¿Podría funcionar en otros lugares?",
    intro:
      "Quizás, pero no tal como está. California es poco común: la ley nombra un número (el 15% de los estudiantes de una escuela), así que solo con datos públicos puedo saber qué idiomas debe un distrito. Leí las reglas de otros diez estados y las reglas federales. En esos diez no encontré un porcentaje que decida qué avisos se traducen. No busqué en el resto de los estados.",
    tableCaption: "Reglas sobre traducir avisos a los padres en otros diez estados",
    cols: { state: "Estado", rule: "Regla", number: "Número que decide", what: "Qué pide" },
    rows: [
      { id: "ny", state: "Nueva York", rule: "Reglamento 8 NYCRR 154-2.3", number: "No encontré un porcentaje", what: "Los avisos y las reuniones para los padres de estudiantes de inglés se dan en inglés y en el idioma que el padre entiende mejor." },
      { id: "tx", state: "Texas", rule: "Código de Educación 29.056", number: "No hay porcentaje para los avisos. 20 estudiantes de un idioma en un grado inician un programa bilingüe.", what: "El aviso escrito de que un niño es estudiante de inglés se da en inglés y en el idioma principal del padre." },
      { id: "wa", state: "Washington", rule: "Ley RCW 28A.183.040", number: "No hay porcentaje. Los distritos muy pequeños con pocos estudiantes de inglés quedan exentos.", what: "Cada año el distrito publica su plan de ayuda con el idioma, traducido a los idiomas comunes de sus familias. El texto no da un número para \"común.\"" },
      { id: "il", state: "Illinois", rule: "Ley 105 ILCS 5/14C-4", number: "No hay porcentaje para los avisos. 20 estudiantes de un idioma inician un programa bilingüe.", what: "El aviso de que un niño entró al programa bilingüe se da en inglés y en el idioma principal del niño." },
      { id: "ma", state: "Massachusetts (MA)", rule: "M.G.L. c. 71A, sección 12", number: "No encontré un porcentaje", what: "Un aviso anual de los derechos sobre el programa, en un idioma que el padre entienda \"en la medida de lo posible.\" Nuevas reglas sobre intérpretes y traductores empiezan el 1 de septiembre de 2027." },
      { id: "fl", state: "Florida", rule: "Regla 6A-6.0902", number: "No encontré un porcentaje", what: "La regla enumera lo que debe decir el aviso a los padres. En el texto que leí no encontré una regla sobre el idioma. Hay una orden judicial relacionada que no leí." },
      { id: "mn", state: "Minnesota", rule: "Ley Minn. Stat. 124D.61", number: "No encontré un porcentaje en la parte que leí", what: "Casi nada sobre el idioma: un plan escrito está disponible para los padres si lo piden. No leí todo el capítulo." },
      { id: "or", state: "Oregón", rule: "Regla OAR 581-021-0260", number: "No encontré un porcentaje en la parte que leí", what: "El aviso anual de los derechos sobre los expedientes del estudiante debe llegar a los padres cuyo idioma en casa no es el inglés. No pude leer la otra regla que podría aplicar." },
      { id: "nj", state: "Nueva Jersey", rule: "N.J.A.C. 6A:15-1.12 y 1.14", number: "No hay porcentaje para los avisos. 20 estudiantes de un idioma inician un programa bilingüe.", what: "El aviso de colocación, y la información clave de la escuela, como boletas y manuales, se dan en el idioma principal del padre y en inglés." },
      { id: "hi", state: "Hawái", rule: "Política 105-14 de la Junta de Educación", number: "No está claro", what: "La política no nombra ningún número. No pude abrir la ley de acceso al idioma del estado." },
    ],
    federal:
      "Las reglas federales tampoco nombran un número. Una carta federal de 2015 decía que los distritos deben comunicarse con los padres que hablan poco inglés \"en un idioma que puedan entender,\" pero era una carta de orientación, no una ley, y según las noticias el Departamento de Educación la retiró en agosto de 2025. En lo que leí, el Título VI y la Ley de Igualdad de Oportunidades Educativas no han cambiado.",
    meaning:
      "Así que una copia de Fair Notice para otro estado necesitaría otra prueba, por ejemplo \"¿el distrito publica el aviso para estudiantes de inglés en los idiomas principales de sus propios estudiantes de inglés?\" Washington parece el mejor estado para probar después, porque ya pide un aviso público anual en los idiomas comunes de las familias.",
    unclear:
      "\"No está claro\" o \"no leí\" significa que no pude abrir o terminar el texto oficial. Esto no es asesoría legal, y ninguna fila dice que un distrito o un estado infrinja la ley. Cada nombre de regla enlaza al texto que leí; algunos son copias públicas, no el sitio del propio estado.",
    sourceLabel: (state: string, rule: string): string => `${rule} (${state}), texto que leí`,
  },

  use: {
    heading: "Usar los datos",
    intro: "Todo lo que hay detrás de los resultados es abierto. Cada fila tiene su enlace, la fecha en que lo revisé y cómo se encontró.",
    files: {
      findings: "una fila por distrito e idioma, con el resultado y la evidencia",
      findingsJson: "las mismas filas, más la lista de avisos detrás de cada una",
      districts: "una fila por distrito",
      notices: "cada aviso y documento que leyó el rastreador, con sus pruebas de PDF",
      dictionary: "qué significa cada columna",
    },
    fileLabel: (file: string): string => `Descargar ${file}`,
    license: "Los datos vienen del Departamento de Educación de California y de los sitios web de los distritos. Se pueden reutilizar libremente, diciendo de dónde vienen.",
    citeHeading: "Cómo citar esto",
    citeIntro: "Una cita sencilla, y un archivo CITATION.cff que herramientas como GitHub y Zotero pueden leer.",
    citationFile: "Descargar CITATION.cff",
    contactHeading: "¿Quiere estudiar esto conmigo?",
    contactBody: "Me gustaría trabajar con alguien que pueda codificar respuestas a mano, hacer pruebas con personas que usan lectores de pantalla o preguntar a los distritos qué envían a casa. Escríbame.",
    subject: "Investigación sobre Fair Notice",
    safety: "Publicar en internet no es la única forma en que un distrito puede enviar los avisos.",
  },
};
