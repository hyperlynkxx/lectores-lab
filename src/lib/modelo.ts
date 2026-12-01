import type { Abierto, Ancla, Evento, Par, Seccion } from "./tipos.ts"

/* Lo que se ve sale de los eventos: los hilos, las respuestas enteras con su contrarréplica, y el estado
   de cada cosa (el último que puso Teo). Nada de esto se guarda: se recalcula al leer. */

export type Estado = "pendiente" | "aprobado" | "descartado"
type De<T extends Evento["tipo"]> = Abierto & { ev: Extract<Evento, { tipo: T }> }

export type Hilo = { raiz: De<"comentario">; mensajes: De<"comentario">[]; estado: Estado; lector: string; ultimo: number }
export type Respuesta = { r: De<"respuesta">; contra: De<"contrarreplica"> | null; estado: Estado; lector: string; ultimo: number }
export type Modelo = {
  hilos: Hilo[]
  respuestas: Respuesta[]
  preguntas: De<"pregunta">[]
  /* por ancla: los hilos que cuelgan de cada oración, bloque o concepto */
  porAncla: Map<string, Hilo[]>
}

const es = <T extends Evento["tipo"]>(a: Abierto, t: T): a is De<T> => a.ev.tipo === t

export function armarModelo(evs: Abierto[]): Modelo {
  const estados = new Map<string, Estado>()
  for (const a of evs) if (es(a, "estado")) estados.set(a.ev.de, a.ev.estado)
  const hilos = new Map<string, Hilo>()
  const respuestas = new Map<string, Respuesta>()
  const preguntas: De<"pregunta">[] = []
  for (const a of evs) {
    if (es(a, "comentario")) {
      if (!a.ev.hilo) hilos.set(a.id, { raiz: a, mensajes: [a], estado: estados.get(a.id) ?? "pendiente", lector: a.lector, ultimo: a.t })
      else {
        const h = hilos.get(a.ev.hilo)
        if (h) {
          h.mensajes.push(a)
          h.ultimo = a.t
        }
      }
    } else if (es(a, "respuesta")) respuestas.set(a.id, { r: a, contra: null, estado: estados.get(a.id) ?? "pendiente", lector: a.lector, ultimo: a.t })
    else if (es(a, "contrarreplica")) {
      const r = respuestas.get(a.ev.a)
      if (r) {
        r.contra = a
        r.ultimo = a.t
      }
    } else if (es(a, "pregunta")) preguntas.push(a)
  }
  const porAncla = new Map<string, Hilo[]>()
  for (const h of hilos.values()) {
    const k = claveAncla(h.raiz.ev.ancla)
    porAncla.set(k, [...(porAncla.get(k) ?? []), h])
  }
  return { hilos: [...hilos.values()], respuestas: [...respuestas.values()], preguntas, porAncla }
}

export const claveAncla = (a: Pick<Ancla, "id">) => a.id

/* del id de una oración o un concepto, su bloque: b18s2 → b18, b14k2 → b14 */
export const bloqueDe = (id: string) => id.slice(0, 3)

/* ¿espera algo de Teo? un hilo cuyo último mensaje es del lector, o una respuesta sin contestar */
export const esperaTeo = (h: Hilo) => h.estado !== "descartado" && h.mensajes[h.mensajes.length - 1].ev.autor === "lector"
export const respuestaEspera = (r: Respuesta) => r.estado !== "descartado" && !r.contra

/* ---- la vista de dos columnas ----
   Los pares salen solos de las citas de la contrarréplica: cada cita de la respuesta del lector se
   empareja con la primera oración del texto que Teo escribió justo después, en la misma sección. Si la
   contrarréplica trae pares escritos a mano (el intercambio de Cat), se suman primero. */
export const COLORES = ["ambar", "verde", "azul", "rosa", "cian", "naranja", "violeta", "rojo", "lima"]

const primeraOracion = (t: string) => {
  const limpio = t.replace(/\*\*|_/g, "")
  const m = /^(.+?[.!?])(\s|$)/.exec(limpio)
  return (m ? m[1] : limpio).trim()
}

export function paresDe(contra: { secciones: Seccion[]; pares: Par[] }): Par[] {
  const out: Par[] = [...contra.pares]
  let n = out.length
  contra.secciones.forEach((s, si) => {
    s.piezas.forEach((p, pi) => {
      if (p.tipo !== "citaRespuesta") return
      const sig = s.piezas.slice(pi + 1).find((x) => x.tipo === "texto")
      out.push({
        id: `auto-${si}-${pi}`,
        color: COLORES[n++ % COLORES.length],
        suya: { seccion: p.cita.seccion, cita: p.cita.texto },
        tuya: sig && sig.tipo === "texto" ? { seccion: si, cita: primeraOracion(sig.texto) } : null,
      })
    })
  })
  return out
}

/* el texto de una sección, sin marcas, para buscar citas */
export const textoPlano = (s: Seccion) =>
  s.piezas
    .map((p) => (p.tipo === "texto" ? p.texto : ""))
    .join("\n")
    .replace(/\*\*|_/g, "")

export function cuando(t: number) {
  const d = new Date(t)
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
}
