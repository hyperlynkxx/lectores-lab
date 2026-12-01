import { Fragment, type ReactNode, type MouseEvent } from "react"
import fragmentoJson from "../datos/fragmento.json"
import type { Ancla, Bloque, Fragmento as TFragmento, Oracion, Parte } from "../lib/tipos.ts"

export const FRAGMENTO = fragmentoJson as TFragmento

/* el texto de una oración, de un bloque o de un concepto, para guardarlo con el ancla */
export const textoOracion = (o: Oracion) => o.partes.map((p) => p.t).join("")
export const textoBloque = (b: Bloque) => b.oraciones.map((o) => textoOracion(o) + o.sep).join("").trim()
export const oracionPorId = new Map(FRAGMENTO.bloques.flatMap((b) => b.oraciones.map((o) => [o.id, o] as const)))
export const bloquePorId = new Map(FRAGMENTO.bloques.map((b) => [b.id, b] as const))
export function textoConcepto(id: string) {
  for (const b of FRAGMENTO.bloques) for (const o of b.oraciones) for (const p of o.partes) if (p.k === id) return p.t
  return ""
}
export function anclaDe(id: string): Ancla {
  if (bloquePorId.has(id)) return { tipo: "bloque", id, texto: textoBloque(bloquePorId.get(id)!) }
  if (oracionPorId.has(id)) return { tipo: "oracion", id, texto: textoOracion(oracionPorId.get(id)!) }
  return { tipo: "concepto", id, texto: textoConcepto(id) }
}

export type Marca = { n: number; espera?: boolean; color?: string }

/* El fragmento, tocable: una oración se elige tocándola, un concepto (lo que está en negrita) tocándolo,
   y un bloque entero con su ¶. Se eligió tocar y no seleccionar con el mouse porque en el celular la
   selección nativa pelea con el menú del sistema (ver /decidir). */
export function TextoFragmento({
  seleccion,
  elegir,
  marcas,
  despuesDe,
  alLado,
  compacto,
}: {
  seleccion: Ancla | null
  elegir: (a: Ancla | null) => void
  marcas?: Map<string, Marca>
  despuesDe?: (b: Bloque) => ReactNode
  alLado?: (b: Bloque) => ReactNode
  compacto?: boolean
}) {
  const sel = seleccion?.id
  const tocar = (id: string) => (e: MouseEvent) => {
    e.stopPropagation()
    const ya = sel === id
    elegir(ya ? null : anclaDe(id))
  }
  const marca = (id: string) => marcas?.get(id)
  const parte = (p: Parte, i: number) => {
    let n: ReactNode = p.t
    if (p.i) n = <em>{n}</em>
    if (p.k) {
      const m = marca(p.k)
      return (
        <button
          key={i}
          type="button"
          className={`fx-concepto${sel === p.k ? " elegido" : ""}${m ? " marcado" : ""}`}
          data-ancla={p.k}
          onClick={tocar(p.k)}
        >
          {n}
          {m && <sup className="fx-n">{m.n}</sup>}
        </button>
      )
    }
    if (p.b) n = <strong>{n}</strong>
    return <Fragment key={i}>{n}</Fragment>
  }
  const oracion = (o: Oracion) => {
    const m = marca(o.id)
    return (
      <Fragment key={o.id}>
        <span
          className={`fx-oracion${sel === o.id ? " elegida" : ""}${m ? " marcada" : ""}${m?.espera ? " espera" : ""}`}
          data-ancla={o.id}
          onClick={tocar(o.id)}
        >
          {o.partes.map(parte)}
          {m && <sup className="fx-n">{m.n}</sup>}
        </span>
        {o.sep}
      </Fragment>
    )
  }
  return (
    <article className={`fx essay-prose${compacto ? " compacto" : ""}`} lang="en">
      {FRAGMENTO.bloques.map((b) => {
        if (b.tipo === "h2")
          return (
            <Fragment key={b.id}>
              <h2 id={b.id}>{textoOracion(b.oraciones[0])}</h2>
              {despuesDe?.(b)}
            </Fragment>
          )
        const m = marca(b.id)
        const cuerpo = (
          <div className={`fx-bloque${sel === b.id ? " elegido" : ""}${m ? " marcado" : ""}`} id={b.id} data-ancla={b.id}>
            <button type="button" className="fx-pilcrow" aria-label="Select the whole paragraph" onClick={tocar(b.id)}>
              ¶{m && <sup className="fx-n">{m.n}</sup>}
            </button>
            {b.tipo === "li" ? (
              <ul>
                <li>{b.oraciones.map(oracion)}</li>
              </ul>
            ) : (
              <p>{b.oraciones.map(oracion)}</p>
            )}
          </div>
        )
        return (
          <Fragment key={b.id}>
            {alLado ? (
              <div className="fx-fila">
                {cuerpo}
                <div className="fx-margen">{alLado(b)}</div>
              </div>
            ) : (
              cuerpo
            )}
            {despuesDe?.(b)}
          </Fragment>
        )
      })}
    </article>
  )
}

/* la cita de un pasaje, como la ve quien lee un comentario o una respuesta */
export function CitaAncla({ ancla, corta }: { ancla: Ancla; corta?: boolean }) {
  const t = corta && ancla.texto.length > 160 ? ancla.texto.slice(0, 157).trimEnd() + "…" : ancla.texto
  const tipo = ancla.tipo === "oracion" ? "sentence" : ancla.tipo === "bloque" ? "paragraph" : "concept"
  return (
    <blockquote className={`cita-ancla tipo-${ancla.tipo}`}>
      <span className="etiqueta">{tipo}</span>
      <span className="cita-texto">{t}</span>
    </blockquote>
  )
}
