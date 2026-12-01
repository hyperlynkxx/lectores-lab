import { useMemo, useState, type ReactNode } from "react"
import { SelectorAlt } from "../App.tsx"
import { Companion } from "../componentes/Companion.tsx"
import { FRAGMENTO, TextoFragmento, type Marca } from "../componentes/Fragmento.tsx"
import { HiloVista, NuevoComentario } from "../componentes/Hilo.tsx"
import { useLab } from "../lib/contexto.tsx"
import { bloqueDe, esperaTeo, type Hilo } from "../lib/modelo.ts"
import type { Ancla, Bloque } from "../lib/tipos.ts"
import { ir, useAlt } from "../lib/url.ts"
import { citarEnRespuesta } from "./Responder.tsx"

type Modo = "comentar" | "preguntar" | null

/* la barra de lo elegido: qué se puede hacer con un pasaje */
function BarraSeleccion({ ancla, poner, limpiar, lector }: { ancla: Ancla; poner: (m: Modo) => void; limpiar: () => void; lector: boolean }) {
  const tipo = ancla.tipo === "oracion" ? "Sentence" : ancla.tipo === "bloque" ? "Paragraph" : "Concept"
  return (
    <div className="barra-sel" role="toolbar" aria-label="Selected passage">
      <span className="barra-sel-que">
        <span className="etiqueta">{tipo}</span> {ancla.texto.length > 70 ? ancla.texto.slice(0, 68) + "…" : ancla.texto}
      </span>
      <div className="barra-sel-botones">
        {lector && (
          <button type="button" className="btn btn-primario btn-chico" onClick={() => poner("comentar")}>
            Comment
          </button>
        )}
        <button type="button" className="btn btn-chico" onClick={() => poner("preguntar")}>
          Ask the companion
        </button>
        {lector && (
          <button
            type="button"
            className="btn btn-chico"
            onClick={() => {
              citarEnRespuesta(ancla)
              ir("/responder")
            }}
          >
            Quote in my response
          </button>
        )}
        <button type="button" className="btn btn-chico" aria-label="Clear selection" onClick={limpiar}>
          ×
        </button>
      </div>
    </div>
  )
}

export function Leer() {
  const { modelo, sesion, lector } = useLab()
  const alt = useAlt("comentar")
  const [sel, setSel] = useState<Ancla | null>(null)
  const [modo, setModo] = useState<Modo>(null)
  const [panel, setPanel] = useState(false)
  const esLector = sesion?.rol === "lector"

  const marcas = useMemo(() => {
    const m = new Map<string, Marca>()
    for (const [id, hs] of modelo.porAncla) m.set(id, { n: hs.length, espera: hs.some(esperaTeo) })
    return m
  }, [modelo])
  const porBloque = useMemo(() => {
    const m = new Map<string, Hilo[]>()
    for (const h of modelo.hilos) {
      const b = bloqueDe(h.raiz.ev.ancla.id)
      m.set(b, [...(m.get(b) ?? []), h])
    }
    return m
  }, [modelo])

  const elegir = (a: Ancla | null) => {
    setSel(a)
    setModo(null)
    // en el panel, tocar un pasaje con conversación la abre
    if (a && alt === "c" && modelo.porAncla.has(a.id)) setPanel(true)
  }
  const cerrar = () => {
    setSel(null)
    setModo(null)
  }
  const comentandoEn = (b: Bloque) => modo === "comentar" && sel && bloqueDe(sel.id) === b.id
  const nuevo = sel && modo === "comentar" ? <NuevoComentario ancla={sel} listo={cerrar} cancelar={() => setModo(null)} /> : null

  /* A · Margen: los hilos al costado de su párrafo */
  const alLado =
    alt === "a"
      ? (b: Bloque) => (
          <>
            {comentandoEn(b) && nuevo}
            {(porBloque.get(b.id) ?? []).map((h) => (
              <HiloVista key={h.raiz.id} hilo={h} compacto />
            ))}
          </>
        )
      : undefined

  /* B · En línea: se abren debajo del párrafo, plegados hasta que se tocan */
  const despuesDe = alt === "b" ? (b: Bloque) => <EnLinea hilos={porBloque.get(b.id) ?? []} nuevo={comentandoEn(b) ? nuevo : null} /> : undefined

  const total = modelo.hilos.length
  return (
    <main className={`leer alt-comentar-${alt}${panel && alt === "c" ? " con-panel" : ""}`}>
      <div className="leer-cabeza">
        <SelectorAlt piezas={["comentar", "companion"]} />
        <p className="essay-caption">
          From the journals · {FRAGMENTO.fecha} ·{" "}
          <a href={FRAGMENTO.url} target="_blank" rel="noreferrer">
            on hyperlynkx ↗
          </a>
        </p>
        <h1 className="essay-heading">{FRAGMENTO.titulo}</h1>
        <p className="essay-dek">
          {esLector
            ? "Tap a sentence, a concept in bold, or the ¶ of a paragraph. You can comment on it, ask the companion, or quote it in a longer response."
            : `Every reader's conversation, on the text. ${total} conversation${total === 1 ? "" : "s"}.`}
        </p>
        {sesion?.rol === "lector" && lector(sesion.lectores[0].id)?.inventado && (
          <p className="essay-caption">
            <span className="inventado">invented reader</span> This reader and everything they wrote are test data.
          </p>
        )}
      </div>

      <div className="leer-cuerpo">
        <TextoFragmento seleccion={sel} elegir={elegir} marcas={marcas} alLado={alLado} despuesDe={despuesDe} />
      </div>

      {alt === "c" && (
        <>
          <button type="button" className="btn panel-boton" onClick={() => setPanel((x) => !x)} aria-expanded={panel}>
            Conversations · {total}
          </button>
          {(panel || (modo === "comentar" && sel)) && (
            <aside className="panel-hilos" aria-label="Conversations">
              <div className="comp-cabeza">
                <span className="etiqueta">Conversations</span>
                <button type="button" className="btn btn-chico" onClick={() => (setPanel(false), setModo(null))} aria-label="Close">
                  ×
                </button>
              </div>
              {nuevo}
              {modelo.hilos
                .slice()
                .sort((a, b) => (sel && a.raiz.ev.ancla.id === sel.id ? -1 : sel && b.raiz.ev.ancla.id === sel.id ? 1 : a.raiz.ev.ancla.id.localeCompare(b.raiz.ev.ancla.id)))
                .map((h) => (
                  <HiloVista key={h.raiz.id} hilo={h} />
                ))}
              {!total && !nuevo && <p className="essay-caption">No conversations yet.</p>}
            </aside>
          )}
        </>
      )}

      {sel && modo === "preguntar" && <Companion ancla={sel} cerrar={() => setModo(null)} />}
      {sel && modo !== "comentar" && <BarraSeleccion ancla={sel} poner={setModo} limpiar={cerrar} lector={esLector} />}
    </main>
  )
}

function EnLinea({ hilos, nuevo }: { hilos: Hilo[]; nuevo: ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  if (!hilos.length && !nuevo) return null
  return (
    <div className="en-linea">
      {nuevo}
      {hilos.length > 0 && (
        <button type="button" className="en-linea-boton" onClick={() => setAbierto((x) => !x)} aria-expanded={abierto}>
          {abierto ? "Hide" : "Show"} {hilos.length} conversation{hilos.length === 1 ? "" : "s"}
          {hilos.some(esperaTeo) && <span className="punto-espera" aria-label="waiting for Teo" />}
        </button>
      )}
      {abierto && hilos.map((h) => <HiloVista key={h.raiz.id} hilo={h} />)}
    </div>
  )
}
