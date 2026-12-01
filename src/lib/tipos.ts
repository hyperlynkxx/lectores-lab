import type { Sellado } from "./cifra.ts"

/* ---- el fragmento, como lo deja scripts/fragmento.mjs ---- */
export type Parte = { t: string; b?: 1; i?: 1; k?: string }
export type Oracion = { id: string; partes: Parte[]; sep: string }
export type Bloque = { id: string; tipo: "h2" | "p" | "li"; seccion: string | null; oraciones: Oracion[] }
export type Fijado = { nombre: string; autor: string; que: string; oracion: string | null }
export type Fragmento = { slug: string; titulo: string; fecha: string; url: string; bloques: Bloque[]; fijados: Fijado[] }

/* ---- lo que se guarda ----
   Un registro es un evento cifrado con la llave de un lector. El almacén solo ve registros: no sabe qué
   dicen ni de quién son (el `lector` es el id opaco de su entrada en el llavero). Es append-only: nada se
   pisa, y por eso dos lectores escribiendo a la vez no se pisan. */
export type Registro = { id: string; lector: string; t: number } & Sellado

export type Entrada = { id: string; lector: Sellado; teo: Sellado }
export type Llavero = { v: 1; iter: number; sal: string; entradas: Entrada[] }
/* lo que hay adentro de cada sobre del llavero */
export type Sobre = { k: string; nombre: string; inventado: boolean }

/* ---- lo que hay adentro de un registro ---- */
export type Ancla = { tipo: "oracion" | "bloque" | "concepto"; id: string; texto: string }
/* una cita de la respuesta del lector, para la contrarréplica de Teo */
export type CitaRespuesta = { respuesta: string; seccion: number; texto: string }

export type Pieza =
  | { tipo: "texto"; texto: string }
  | { tipo: "cita"; ancla: Ancla }
  | { tipo: "citaRespuesta"; cita: CitaRespuesta }
  | { tipo: "link"; url: string; titulo: string }
  | { tipo: "video"; url: string; youtube: string; titulo: string }
export type Seccion = { titulo: string | null; piezas: Pieza[] }

export type Par = {
  id: string
  color: string
  suya: { seccion: number; cita: string }
  tuya: { seccion: number; cita: string } | null
  nota?: string
}

export type Autor = "lector" | "teo"
export type Evento =
  | { tipo: "comentario"; autor: Autor; ancla: Ancla; texto: string; hilo?: string }
  | { tipo: "respuesta"; autor: "lector"; titulo: string; secciones: Seccion[] }
  | { tipo: "contrarreplica"; autor: "teo"; a: string; secciones: Seccion[]; pares: Par[] }
  | { tipo: "estado"; autor: "teo"; de: string; estado: "aprobado" | "descartado" | "pendiente" }
  | { tipo: "pregunta"; autor: "lector"; ancla: Ancla; texto: string }

/* un registro abierto: el evento con su id, su lector y su hora */
export type Abierto = { id: string; lector: string; t: number; ev: Evento }

export type Lector = { id: string; nombre: string; inventado: boolean; llave: CryptoKey }
export type Sesion = { rol: "teo" | "lector"; lectores: Lector[]; codigo: string }
