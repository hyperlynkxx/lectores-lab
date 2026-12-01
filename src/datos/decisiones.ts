import type { Pieza } from "../lib/url.ts"

/* Lo que ve Teo en /decidir: cada pieza con sus tres alternativas, lo que la corrida decidió sola con su
   porqué, y una casilla por cada decisión que es de él. Esto lo lee Teo, así que va en castellano. */

export type Alternativa = { alt: "a" | "b" | "c"; nombre: string; que: string; ruta: string; captura?: string }
export type PiezaDecidir = { pieza: Pieza; nombre: string; etapa: number; alternativas: Alternativa[]; recomendada: "a" | "b" | "c"; porque: string }

export const PIEZAS_DECIDIR: PiezaDecidir[] = [
  {
    pieza: "comentar",
    nombre: "Comentar el fragmento",
    etapa: 2,
    alternativas: [
      { alt: "a", nombre: "Margen", que: "Los hilos al costado de su párrafo, como notas al margen. En el celular caen debajo del párrafo.", ruta: "/" },
      { alt: "b", nombre: "En línea", que: "Los hilos se pliegan debajo del párrafo y se abren al tocarlos; el texto queda limpio hasta que se pide.", ruta: "/" },
      { alt: "c", nombre: "Panel", que: "Un panel aparte con todas las conversaciones; tocar un pasaje marcado abre la suya.", ruta: "/" },
    ],
    recomendada: "a",
    porque: "Es la que deja ver a la vez el pasaje y lo que se dijo de él, que es el punto de anclar. Con muchos lectores el margen se llena: ahí la B escala mejor.",
  },
  {
    pieza: "responder",
    nombre: "La respuesta entera",
    etapa: 3,
    alternativas: [
      { alt: "a", nombre: "Documento", que: "Una sola columna que se lee como va a quedar, con las herramientas arriba y fijas; citar abre el texto en un modal.", ruta: "/responder" },
      { alt: "b", nombre: "Tarjetas", que: "Cada sección es una tarjeta con su subtítulo, sus herramientas y flechas para reordenar.", ruta: "/responder" },
      { alt: "c", nombre: "Al lado", que: "El fragmento a la izquierda, siempre a mano para citar, y el editor a la derecha; en el celular, dos pestañas.", ruta: "/responder" },
    ],
    recomendada: "c",
    porque: "La de Cat es una réplica que cita mucho: tener el texto al lado hace que citar sea un toque y no un viaje. En el celular se vuelve dos pestañas y no pierde nada.",
  },
  {
    pieza: "companion",
    nombre: "El companion",
    etapa: 4,
    alternativas: [
      { alt: "a", nombre: "Globo", que: "Una tarjeta que sale pegada al pasaje, con la respuesta preescrita: el concepto, quién, dónde se estudia.", ruta: "/" },
      { alt: "b", nombre: "Conversación", que: "Una hoja de abajo con el pasaje como contexto y preguntas libres, como un chat.", ruta: "/" },
      { alt: "c", nombre: "Lente", que: "Un panel al costado que trata el pasaje como objeto de estudio: la respuesta, los conceptos fijados alrededor, y preguntar otra cosa.", ruta: "/" },
    ],
    recomendada: "c",
    porque: "Es la que usa todo lo que hay sin servidor (lo preescrito y los 39 conceptos fijados de la capa) y la que mejor recibe al servidor después, sin parecer un chat que no contesta.",
  },
  {
    pieza: "bandeja",
    nombre: "La bandeja de Teo",
    etapa: 5,
    alternativas: [
      { alt: "a", nombre: "Correo", que: "La lista a la izquierda, lo abierto a la derecha, filtros por estado; lo que espera, arriba.", ruta: "/bandeja" },
      { alt: "b", nombre: "Columnas", que: "Espera, aprobado y dejado de lado en tres columnas, con aprobar y dejar de lado en cada tarjeta.", ruta: "/bandeja" },
      { alt: "c", nombre: "Sobre el texto", que: "El fragmento con lo de todos encima, y las respuestas enteras en una tira arriba.", ruta: "/bandeja" },
    ],
    recomendada: "a",
    porque: "Es la que escala a muchos lectores y muchos fragmentos, y la que se pasa más fácil al hub. La C es la más linda para un fragmento con mucha conversación; puede ser una segunda vista.",
  },
]

/* lo que decidió la corrida sola, con su porqué */
export const DECIDIDO: { que: string; porque: string }[] = [
  { que: "Elegir un pasaje tocándolo, no seleccionándolo con el mouse.", porque: "En el celular la selección nativa pelea con el menú del sistema y el lector no sabe dónde termina. Tocar una oración, un concepto en negrita o el ¶ del párrafo da las tres escalas que pidió Teo sin ambigüedad." },
  { que: "Las oraciones y los conceptos salen del fragmento con un script (scripts/fragmento.mjs).", porque: "Un comentario anclado necesita un id estable. Los conceptos son las negritas del fragmento: son los términos que Teo ya marcó." },
  { que: "Un sobre por lector: una llave de datos propia, cerrada dos veces en el llavero (con su código y con el de Teo).", porque: "Es la única forma de que el código de un lector abra solo lo suyo y el de Teo abra todo, sin servidor. El esquema de base es el de /r/cat-turner (AES-GCM, PBKDF2 a 210.000 vueltas)." },
  { que: "Códigos de tres palabras y cuatro números (luna-faro-sal-0420), no de una palabra.", porque: "Con una palabra y cuatro números hay 120.000 códigos, y con el llavero público se pueden probar todos. Con tres palabras son 2.600 millones." },
  { que: "Los registros son append-only y sin nada legible: ni nombre, ni tipo, ni a quién responden.", porque: "Dos lectores escribiendo a la vez no se pisan, y el repo público no dice ni quién escribió ni cuánto." },
  { que: "Contestar un comentario lo aprueba.", porque: "Teo contestando algo que no aprobó no tiene sentido, y ahorra un toque por hilo." },
  { que: "Los pares de la vista de dos columnas se arman con cada cita de la contrarréplica y la primera oración que Teo escribe después.", porque: "Es lo que hizo a mano con Cat: cita lo de ella y contesta abajo. El intercambio de Cat trae sus pares escritos a mano y se respetan." },
  { que: "En el sitio publicado, lo que manda un lector lo ve Teo solo en el mismo navegador.", porque: "Sin backend no hay dónde juntarlo. Para probar dos lectores a la vez está el servidor local (npm run servidor y ?almacen=servidor). El backend real es la etapa 7." },
  { que: "El companion contesta con lo preescrito (15 pasajes) y, donde no hay, con los conceptos fijados de la capa del fragmento.", porque: "Así casi todo el fragmento tiene algo útil sin servidor. Lo que se pregunta libre se guarda y Teo lo ve en la bandeja." },
  { que: "Lo que ve el lector, en inglés; lo que ve Teo en /decidir, en castellano.", porque: "Lo pide CORRIDA.md: Cat lee en inglés." },
  { que: "Los conceptos fijados de la capa se muestran al lector reescritos a su voz («the essay» en vez de «your essay») y con los autores en inglés.", porque: "La capa está escrita para Teo. El cambio lo hace scripts/fragmento.mjs con una lista fija, y avisa si queda algo dirigido a Teo." },
  { que: "Queda para la etapa 7: que un lector no pueda escribir como si fuera Teo.", porque: "Lector y Teo cierran con la misma llave de datos del lector, así que el campo «autor» no está firmado. Sin servidor no hay cómo; el Worker lo resuelve verificando quién manda." },
  { que: "Queda para después: elegir pasajes con el teclado.", porque: "Las oraciones se tocan con el mouse o el dedo; los conceptos y el ¶ sí son botones. Hacer tabulables las 59 oraciones necesita otro diseño de foco." },
]

/* las decisiones que son de Teo */
export const PREGUNTAS: { id: string; que: string; opciones: string[] }[] = [
  { id: "comentar", que: "¿Qué forma de comentar?", opciones: ["A · Margen", "B · En línea", "C · Panel", "Mezcla (anotar)"] },
  { id: "responder", que: "¿Qué editor de respuesta?", opciones: ["A · Documento", "B · Tarjetas", "C · Al lado", "Mezcla (anotar)"] },
  { id: "companion", que: "¿Qué companion?", opciones: ["A · Globo", "B · Conversación", "C · Lente", "Mezcla (anotar)"] },
  { id: "bandeja", que: "¿Qué bandeja?", opciones: ["A · Correo", "B · Columnas", "C · Sobre el texto", "Mezcla (anotar)"] },
  { id: "aprobar", que: "¿Un comentario se ve en el hilo del lector antes de que lo apruebes?", opciones: ["Sí, marcado como esperando (como está)", "No, solo después de aprobar"] },
  { id: "publico", que: "¿Lo aprobado podría ser público algún día (otros lectores lo ven)?", opciones: ["No, siempre privado", "Sí, por fragmento, si el lector acepta", "Más adelante"] },
  { id: "elegir", que: "¿Elegir pasajes tocando, o también con la selección del mouse en la computadora?", opciones: ["Tocar alcanza", "Sumar selección libre en la computadora"] },
  { id: "backend", que: "¿Arrancamos la etapa 7 (Worker de Cloudflare y repo privado)?", opciones: ["Sí, creo la cuenta", "Todavía no"] },
]
