import { useLayoutEffect, useState } from "react"
import { useLab } from "../lib/contexto.tsx"
import { useAlt } from "../lib/url.ts"
import type { Ancla, Fijado } from "../lib/tipos.ts"
import { preescritaPara, type Preescrita } from "../datos/companion.ts"
import { FRAGMENTO, CitaAncla } from "./Fragmento.tsx"
import { Composer } from "./Hilo.tsx"

/* lo que el companion sabe de un pasaje: su respuesta preescrita y los conceptos fijados de la capa */
export function saberDe(ancla: Ancla): { pre: Preescrita | null; fijados: Fijado[] } {
  const bloque = ancla.id.slice(0, 3)
  const oracion = ancla.tipo === "concepto" ? FRAGMENTO.bloques.find((b) => b.id === bloque)?.oraciones.find((o) => o.partes.some((p) => p.k === ancla.id))?.id : ancla.id
  const fijados = FRAGMENTO.fijados.filter((f) => f.oracion && (ancla.tipo === "bloque" ? f.oracion.startsWith(bloque) : f.oracion === oracion))
  return { pre: preescritaPara(ancla.id), fijados }
}

const NO_SABE =
  "I don't have a prepared answer for this passage yet. Your question is saved, and the companion will answer it when the live server is running."

const LIBRE =
  "What's above is everything I have offline for this passage. Your question is saved, and the companion will answer it properly when the live server is running."

function Tarjeta({ pre }: { pre: Preescrita }) {
  return (
    <div className="comp-tarjeta">
      <h3 className="comp-titulo">{pre.titulo}</h3>
      <p className="comp-texto">{pre.respuesta}</p>
      <ul className="comp-fuentes">
        {pre.fuentes.map((f) => (
          <li key={f.concepto}>
            <strong>{f.concepto}</strong> · {f.quien}
            <span className="comp-donde">{f.donde}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Fijados({ fijados }: { fijados: Fijado[] }) {
  if (!fijados.length) return null
  return (
    <ul className="comp-fijados">
      {fijados.map((f) => (
        <li key={f.nombre}>
          <strong>{f.nombre}</strong> <span className="comp-donde">{f.autor.replace(/\bsobre\b/, "on").replace(/\by\b/g, "and")}</span>
          <p>{f.que}</p>
        </li>
      ))}
    </ul>
  )
}

/* preguntar algo libre: se guarda (Teo lo ve) y se contesta con lo preescrito si lo hay */
function Preguntar({ ancla, alContestar }: { ancla: Ancla; alContestar: (q: string) => void }) {
  const { mandar, sesion } = useLab()
  return (
    <Composer
      placeholder="Ask about this passage…"
      boton="Ask"
      enviar={async (texto) => {
        if (sesion?.rol === "lector") await mandar({ tipo: "pregunta", autor: "lector", ancla, texto })
        alContestar(texto)
      }}
    />
  )
}

/* A · Globo: una tarjeta que sale pegada al pasaje, como una nota al margen que aparece */
function Globo({ ancla, cerrar }: { ancla: Ancla; cerrar: () => void }) {
  const { pre, fijados } = saberDe(ancla)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  useLayoutEffect(() => {
    const el = document.querySelector<HTMLElement>(`[data-ancla="${ancla.id}"]`)
    if (!el || innerWidth < 720) return setPos(null)
    const r = el.getBoundingClientRect()
    setPos({ top: r.bottom + scrollY + 8, left: Math.min(Math.max(16, r.left + scrollX), innerWidth - 436) })
  }, [ancla.id])
  return (
    <div className={`comp-globo${pos ? "" : " abajo"}`} style={pos ? { top: pos.top, left: pos.left } : undefined} role="dialog" aria-label="Companion">
      <div className="comp-cabeza">
        <span className="etiqueta">Companion</span>
        <button className="btn btn-chico" type="button" onClick={cerrar} aria-label="Close">
          ×
        </button>
      </div>
      {pre ? <Tarjeta pre={pre} /> : fijados.length ? <Fijados fijados={fijados.slice(0, 3)} /> : <p className="comp-texto">{NO_SABE}</p>}
    </div>
  )
}

/* B · Conversación: una hoja de abajo con el pasaje como contexto y preguntas libres */
function Conversacion({ ancla, cerrar }: { ancla: Ancla; cerrar: () => void }) {
  const { pre, fijados } = saberDe(ancla)
  const [msjs, setMsjs] = useState<{ quien: "yo" | "comp"; texto?: string; pre?: Preescrita; fijados?: Fijado[] }[]>(() => [
    pre ? { quien: "comp", pre } : fijados.length ? { quien: "comp", fijados } : { quien: "comp", texto: "Ask me anything about this passage." },
  ])
  return (
    <div className="comp-hoja" role="dialog" aria-label="Companion">
      <div className="comp-cabeza">
        <span className="etiqueta">Companion</span>
        <button className="btn btn-chico" type="button" onClick={cerrar} aria-label="Close">
          ×
        </button>
      </div>
      <CitaAncla ancla={ancla} corta />
      <div className="comp-chat">
        {msjs.map((m, i) => (
          <div key={i} className={`comp-msj comp-${m.quien}`}>
            {m.texto && <p>{m.texto}</p>}
            {m.pre && <Tarjeta pre={m.pre} />}
            {m.fijados && <Fijados fijados={m.fijados} />}
          </div>
        ))}
      </div>
      <Preguntar
        ancla={ancla}
        alContestar={(q) =>
          // lo preescrito ya se mostró arriba: una pregunta libre espera al servidor
          setMsjs((xs) => [...xs, { quien: "yo", texto: q }, { quien: "comp", texto: pre || fijados.length ? LIBRE : NO_SABE }])
        }
      />
    </div>
  )
}

/* C · Lente: un panel al costado que trata el pasaje como objeto de estudio, con todo lo que hay */
function Lente({ ancla, cerrar }: { ancla: Ancla; cerrar: () => void }) {
  const { pre, fijados } = saberDe(ancla)
  const [preguntado, setPreguntado] = useState<string | null>(null)
  return (
    <aside className="comp-lente" role="dialog" aria-label="Companion">
      <div className="comp-cabeza">
        <span className="etiqueta">Lens on this passage</span>
        <button className="btn btn-chico" type="button" onClick={cerrar} aria-label="Close">
          ×
        </button>
      </div>
      <CitaAncla ancla={ancla} corta />
      {pre && <Tarjeta pre={pre} />}
      {fijados.length > 0 && (
        <>
          <h4 className="etiqueta comp-sub">Concepts around it</h4>
          <Fijados fijados={fijados} />
        </>
      )}
      {!pre && !fijados.length && <p className="comp-texto">{NO_SABE}</p>}
      <h4 className="etiqueta comp-sub">Ask something else</h4>
      {preguntado ? <p className="comp-texto">«{preguntado}» · {NO_SABE}</p> : <Preguntar ancla={ancla} alContestar={setPreguntado} />}
    </aside>
  )
}

export function Companion({ ancla, cerrar }: { ancla: Ancla; cerrar: () => void }) {
  const alt = useAlt("companion")
  if (alt === "b") return <Conversacion key={ancla.id} ancla={ancla} cerrar={cerrar} />
  if (alt === "c") return <Lente key={ancla.id} ancla={ancla} cerrar={cerrar} />
  return <Globo key={ancla.id} ancla={ancla} cerrar={cerrar} />
}
