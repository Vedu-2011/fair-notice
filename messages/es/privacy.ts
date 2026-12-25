import type { Messages } from "../types";

export const privacy: Messages["privacy"] = {
  title: "Privacidad",
  metaDescription: "Qué se ve cuando visita Fair Notice, qué se queda en su aparato y a quién preguntar.",
  updated: (date) => `Última actualización: ${date}`,
  lead: "Puede usar todo Fair Notice sin crear una cuenta y sin decirme quién es. No recibo sus búsquedas ni sus cartas.",
  sections: [
    {
      id: "stays",
      heading: "Qué se queda en su aparato",
      items: [
        "Lo que escribe en el buscador. El sitio descarga una lista completa de distritos y escuelas, y su navegador busca en ella.",
        "El idioma que elige para la carta, y la carta misma. El botón de copiar pone la carta en el portapapeles de su aparato. El botón de imprimir abre la ventana de impresión de su propio aparato.",
        "El sitio no usa cookies y no guarda nada en el almacenamiento de su navegador.",
        "Su navegador puede guardar su propio historial y copias de las páginas, como con cualquier sitio. Si comparte el aparato, puede borrarlos en el navegador.",
      ],
    },
    {
      id: "host",
      heading: "Qué ve la empresa que aloja el sitio",
      items: [
        "El sitio funciona en Vercel, una empresa de alojamiento web. Como cualquier empresa de este tipo, Vercel recibe su dirección IP, el tipo de navegador que usa, la hora, la dirección de cada página y archivo que abre y, a veces, la página de donde viene. Lo necesita para enviarle la página y para mantener el sitio funcionando.",
        "La dirección de una página puede decir qué distrito abrió y si lee en inglés o en español. Eso incluye un distrito que abre desde los resultados de búsqueda.",
        "No puse rastreo de visitantes, ni anuncios, ni contador de visitas. No guardo ninguna lista de visitantes. Vercel decide cuánto tiempo guarda sus propios registros.",
      ],
    },
    {
      id: "links",
      heading: "Cuando sale del sitio",
      items: [
        "Los enlaces a los avisos abren el sitio web del distrito escolar, u otro sitio que el distrito usa. Ese sitio ve entonces su visita. Mis enlaces no le dicen que usted viene de Fair Notice.",
        "El enlace para avisar de un problema abre GitHub con el nombre y el código del distrito ya escritos. GitHub ve eso cuando hace clic. Se necesita una cuenta de GitHub, y todo lo que publique allí es público.",
        "Si me escribe un correo, su mensaje llega a mi cuenta de Gmail. Lo uso solo para contestarle y para arreglar el sitio. Si me lo pide, lo borro.",
      ],
    },
    {
      id: "shown",
      heading: "Qué muestra el sitio",
      items: [
        "Los números de estudiantes vienen de los archivos públicos del Departamento de Educación de California. Son totales por escuela y por distrito, sin nombres de estudiantes. En una escuela muy pequeña, un total puede ser de solo 1. Los avisos son archivos que los distritos pusieron en internet.",
        "Algunas páginas tienen una imagen pequeña de la primera página de un aviso. Si su nombre u otro dato suyo aparece en una, dígame y la quito.",
        "Las personas nombradas en la página para investigadores son expertos cuyas palabras o trabajos publicados cito.",
      ],
    },
    {
      id: "young",
      heading: "Estudiantes y niños",
      items: ["El sitio nunca pide nombre, edad, cuenta de la escuela ni foto, a nadie de ninguna edad. Por favor, no ponga el nombre ni los datos de un niño en una publicación pública de GitHub."],
    },
  ],
  vercelLink: "Lea la política de privacidad de Vercel (en inglés)",
  contactHeading: "Preguntas, o algo que quitar",
  contactBody: "Soy el estudiante que hizo este sitio. No guardo nada sobre su visita, así que no tengo nada de ella que buscar ni borrar. Para cualquier otra cosa, escríbame:",
  contactIssues: "Publicar en la página del proyecto en GitHub (público)",
  contactEmail: "Ver mi correo en la página para investigadores (privado)",
};
