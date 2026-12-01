import { useEffect, useRef, useState, type ReactNode } from "react"
import type { Pieza, Seccion } from "../lib/tipos.ts"
import { useAlt } from "../lib/url.ts"
import { CitaAncla } from "./Fragmento.tsx"
import { dominio, PiezaVista, youtubeDe } from "./Piezas.tsx"

/* El editor de una respuesta entera: lo usa el lector para su réplica y Teo para su contrarréplica. Lo
   que cambia entre los dos es de dónde se cita (el fragmento, o la respuesta del lector), y eso entra
   como `Fuente`. Tres formas: documento, tarjetas y al lado. El borrador se guarda en el navegador. */

export type Borrador = { titulo: string; secciones: Seccion[]; activa: number }
export type Fuente = (alCitar: (p: Pieza) => void) => ReactNode

const vacio = (): Borrador => ({ titulo: "", secciones: [{ titulo: "", piezas: [{ tipo: "texto", texto: "" }] }], activa: 0 })

export function useBorrador(clave: string) {
  const k = `lectores-lab:borrador:${clave}`
  const [b, setB] = useState<Borrador>(() => {
    try {
      const x = localStorage.getItem(k)
      return x ? (JSON.parse(x) as Borrador) : vacio()
    } catch {
      return vacio()
    }
  })
  const [guardado, setGuardado] = useState<number | null>(null)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(k, JSON.stringify(b))
        setGuardado(Date.now())
      } catch {
        /* sin almacenamiento no hay borrador */
      }
    }, 400)
    return () => clearTimeout(t)
  }, [b, k])
  const borrar = () => {
    try {
      localStorage.removeItem(k)
    } catch {
      /* nada */
    }
    setB(vacio())
  }
  return { b, setB, guardado, borrar }
}

/* lo que se manda: sin piezas vacías ni secciones vacías */
export function limpio(b: Borrador): Seccion[] {
  return b.secciones
    .map((s) => ({ titulo: (s.titulo ?? "").trim() || null, piezas: s.piezas.filter((p) => p.tipo !== "texto" || p.texto.trim()) }))
    .filter((s) => s.piezas.length)
}

/* ---- operaciones ---- */
function useOps(setB: (f: (b: Borrador) => Borrador) => void) {
  const sec = (i: number, f: (s: Seccion) => Seccion) => setB((x) => ({ ...x, secciones: x.secciones.map((s, j) => (j === i ? f(s) : s)) }))
  return {
    activar: (i: number) => setB((x) => ({ ...x, activa: i })),
    titulo: (t: string) => setB((x) => ({ ...x, titulo: t })),
    tituloSec: (i: number, t: string) => sec(i, (s) => ({ ...s, titulo: t })),
    nuevaSec: () => setB((x) => ({ ...x, secciones: [...x.secciones, { titulo: "", piezas: [{ tipo: "texto", texto: "" }] }], activa: x.secciones.length })),
    borrarSec: (i: number) => setB((x) => (x.secciones.length < 2 ? x : { ...x, secciones: x.secciones.filter((_, j) => j !== i), activa: 0 })),
    moverSec: (i: number, d: -1 | 1) =>
      setB((x) => {
        const j = i + d
        if (j < 0 || j >= x.secciones.length) return x
        const ss = [...x.secciones]
        ;[ss[i], ss[j]] = [ss[j], ss[i]]
        return { ...x, secciones: ss, activa: j }
      }),
    texto: (i: number, k: number, t: string) => sec(i, (s) => ({ ...s, piezas: s.piezas.map((p, j) => (j === k && p.tipo === "texto" ? { ...p, texto: t } : p)) })),
    /* agrega una pieza al final de la sección y, si no es texto, un texto vacío después para seguir */
    agregar: (i: number, p: Pieza) =>
      sec(i, (s) => {
        const ps = [...s.piezas]
        const ult = ps[ps.length - 1]
        if (ult && ult.tipo === "texto" && !ult.texto.trim()) ps.pop()
        ps.push(p)
        if (p.tipo !== "texto") ps.push({ tipo: "texto", texto: "" })
        return { ...s, piezas: ps }
      }),
    quitar: (i: number, k: number) => sec(i, (s) => ({ ...s, piezas: s.piezas.filter((_, j) => j !== k) })),
  }
}
type Ops = ReturnType<typeof useOps>

/* el botón simple de adjuntar: se pega el link, y si es de YouTube queda embebido */
function Adjuntar({ alAdjuntar, cerrar }: { alAdjuntar: (p: Pieza) => void; cerrar: () => void }) {
  const [url, setUrl] = useState("")
  const [titulo, setTitulo] = useState("")
  const yt = youtubeDe(url)
  const valida = /^https?:\/\/\S+\.\S+/.test(url.trim())
  const ok = () => {
    if (!valida) return
    const u = url.trim()
    alAdjuntar(yt ? { tipo: "video", url: u, youtube: yt, titulo: titulo.trim() || "Video" } : { tipo: "link", url: u, titulo: titulo.trim() || dominio(u) })
    cerrar()
  }
  return (
    <div className="adjuntar">
      <input className="campo" autoFocus placeholder="Paste a link (a YouTube link becomes a video)" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ok()} />
      <input className="campo" placeholder="Title (optional)" value={titulo} onChange={(e) => setTitulo(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ok()} />
      <div className="composer-pie">
        {valida && <span className="essay-caption">{yt ? "YouTube video" : dominio(url.trim())}</span>}
        <button type="button" className="btn btn-chico" onClick={cerrar}>
          Cancel
        </button>
        <button type="button" className="btn btn-primario btn-chico" disabled={!valida} onClick={ok}>
          Attach
        </button>
      </div>
    </div>
  )
}

/* un campo de texto que crece con lo que se escribe */
function Area({ valor, cambiar, placeholder }: { valor: string; cambiar: (t: string) => void; placeholder: string }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight + 2}px`
  }, [valor])
  return <textarea ref={ref} className="campo area" rows={3} value={valor} placeholder={placeholder} onChange={(e) => cambiar(e.target.value)} />
}

function Piezas({ s, i, ops }: { s: Seccion; i: number; ops: Ops }) {
  return (
    <>
      {s.piezas.map((p, k) =>
        p.tipo === "texto" ? (
          <Area key={k} valor={p.texto} cambiar={(t) => ops.texto(i, k, t)} placeholder={k === 0 ? "Write…" : "Go on…"} />
        ) : (
          <div key={k} className="pieza-fija">
            {p.tipo === "cita" ? <CitaAncla ancla={p.ancla} corta /> : <PiezaVista p={p} />}
            <button type="button" className="btn btn-chico pieza-quitar" aria-label="Remove" onClick={() => ops.quitar(i, k)}>
              ×
            </button>
          </div>
        )
      )}
    </>
  )
}

/* las herramientas de una sección: citar, adjuntar */
function Herramientas({ i, ops, citar, compacta }: { i: number; ops: Ops; citar: () => void; compacta?: boolean }) {
  const [adj, setAdj] = useState(false)
  return (
    <div className={`herramientas${compacta ? " compacta" : ""}`}>
      {adj ? (
        <Adjuntar alAdjuntar={(p) => ops.agregar(i, p)} cerrar={() => setAdj(false)} />
      ) : (
        <>
          <button type="button" className="btn btn-chico" onClick={() => (ops.activar(i), citar())}>
            ❝ Quote a passage
          </button>
          <button type="button" className="btn btn-chico" onClick={() => setAdj(true)}>
            🔗 Link or video
          </button>
        </>
      )}
    </div>
  )
}

export function Editor({
  clave,
  fuente,
  conTitulo,
  enviar,
  boton,
  pie,
  borradorInicial,
}: {
  clave: string
  fuente: Fuente
  conTitulo: boolean
  enviar: (titulo: string, secciones: Seccion[]) => Promise<void>
  boton: string
  pie?: ReactNode
  borradorInicial?: (b: Borrador, setB: (f: (b: Borrador) => Borrador) => void) => void
}) {
  const alt = useAlt("responder")
  const { b, setB, guardado, borrar } = useBorrador(clave)
  const ops = useOps(setB)
  const [eligiendo, setEligiendo] = useState(false)
  const [pestana, setPestana] = useState<"texto" | "respuesta">("respuesta")
  const [mandando, setMandando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inicial = useRef(false)
  useEffect(() => {
    if (inicial.current) return
    inicial.current = true
    borradorInicial?.(b, setB)
  }, [b, setB, borradorInicial])

  const citar = (p: Pieza) => {
    ops.agregar(b.activa, p)
    setEligiendo(false)
    if (alt === "c") setPestana("respuesta")
  }
  const secs = limpio(b)
  const listo = secs.length > 0 && (!conTitulo || b.titulo.trim().length > 0)
  const mandar = async () => {
    setMandando(true)
    setError(null)
    try {
      await enviar(b.titulo.trim(), secs)
      borrar()
    } catch (e) {
      setError(e instanceof Error ? e.message : "It didn't go through.")
    } finally {
      setMandando(false)
    }
  }

  const cabeza = conTitulo && (
    <input className="campo editor-titulo" placeholder="A title for your response" value={b.titulo} onChange={(e) => ops.titulo(e.target.value)} />
  )
  const enviarPie = (
    <div className="editor-pie">
      <span className="essay-caption" aria-live="polite">
        {guardado ? "Draft saved in this browser" : ""}
      </span>
      {error && <span className="puerta-error">{error}</span>}
      {pie}
      <button type="button" className="btn btn-primario" disabled={!listo || mandando} onClick={mandar}>
        {mandando ? "Sending…" : boton}
      </button>
    </div>
  )
  const tituloSec = (s: Seccion, i: number, ph = "Section title (optional)") => (
    <input className="campo sec-input" placeholder={ph} value={s.titulo ?? ""} onFocus={() => ops.activar(i)} onChange={(e) => ops.tituloSec(i, e.target.value)} />
  )

  /* A · Documento: una sola columna que se lee como va a quedar, las herramientas arriba y fijas */
  if (alt === "a")
    return (
      <div className="editor editor-a">
        <div className="editor-barra">
          <button type="button" className="btn btn-chico" onClick={ops.nuevaSec}>
            + Section
          </button>
          <Herramientas i={b.activa} ops={ops} citar={() => setEligiendo(true)} compacta />
          <span className="essay-caption">into section {b.activa + 1}</span>
        </div>
        {cabeza}
        {b.secciones.map((s, i) => (
          <section key={i} className={`doc-sec${i === b.activa ? " activa" : ""}`} onFocusCapture={() => ops.activar(i)} onClick={() => ops.activar(i)}>
            {tituloSec(s, i)}
            <Piezas s={s} i={i} ops={ops} />
          </section>
        ))}
        {enviarPie}
        {eligiendo && <Elegir fuente={fuente} citar={citar} cerrar={() => setEligiendo(false)} />}
      </div>
    )

  /* B · Tarjetas: cada sección es una tarjeta con sus herramientas, y se reordenan */
  if (alt === "b")
    return (
      <div className="editor editor-b">
        {cabeza}
        {b.secciones.map((s, i) => (
          <section key={i} className={`tarjeta essay-card${i === b.activa ? " activa" : ""}`}>
            <div className="tarjeta-cabeza">
              <span className="etiqueta">Section {i + 1}</span>
              <div className="tarjeta-mover">
                <button type="button" className="btn btn-chico" aria-label="Move up" disabled={i === 0} onClick={() => ops.moverSec(i, -1)}>
                  ↑
                </button>
                <button type="button" className="btn btn-chico" aria-label="Move down" disabled={i === b.secciones.length - 1} onClick={() => ops.moverSec(i, 1)}>
                  ↓
                </button>
                <button type="button" className="btn btn-chico" aria-label="Delete section" disabled={b.secciones.length < 2} onClick={() => ops.borrarSec(i)}>
                  ×
                </button>
              </div>
            </div>
            {tituloSec(s, i, "Subtitle")}
            <Piezas s={s} i={i} ops={ops} />
            <Herramientas i={i} ops={ops} citar={() => setEligiendo(true)} />
          </section>
        ))}
        <button type="button" className="btn tarjeta-nueva" onClick={ops.nuevaSec}>
          + Add a section
        </button>
        {enviarPie}
        {eligiendo && <Elegir fuente={fuente} citar={citar} cerrar={() => setEligiendo(false)} />}
      </div>
    )

  /* C · Al lado: el texto a la izquierda, siempre a mano para citar; en el celular, dos pestañas */
  return (
    <div className="editor editor-c">
      <div className="pestanas" role="tablist">
        <button type="button" role="tab" aria-selected={pestana === "texto"} className={pestana === "texto" ? "activa" : ""} onClick={() => setPestana("texto")}>
          The text
        </button>
        <button type="button" role="tab" aria-selected={pestana === "respuesta"} className={pestana === "respuesta" ? "activa" : ""} onClick={() => setPestana("respuesta")}>
          Your response
        </button>
      </div>
      <div className={`lado-fuente${pestana === "texto" ? " visible" : ""}`}>
        <p className="essay-caption">Tap a passage to quote it into section {b.activa + 1}.</p>
        {fuente(citar)}
      </div>
      <div className={`lado-editor${pestana === "respuesta" ? " visible" : ""}`}>
        {cabeza}
        {b.secciones.map((s, i) => (
          <section key={i} className={`doc-sec${i === b.activa ? " activa" : ""}`} onFocusCapture={() => ops.activar(i)} onClick={() => ops.activar(i)}>
            {tituloSec(s, i)}
            <Piezas s={s} i={i} ops={ops} />
            {i === b.activa && <Herramientas i={i} ops={ops} citar={() => setPestana("texto")} compacta />}
          </section>
        ))}
        <button type="button" className="btn btn-chico" onClick={ops.nuevaSec}>
          + Section
        </button>
        {enviarPie}
      </div>
    </div>
  )
}

function Elegir({ fuente, citar, cerrar }: { fuente: Fuente; citar: (p: Pieza) => void; cerrar: () => void }) {
  return (
    <div className="modal" role="dialog" aria-label="Choose a passage to quote" onClick={cerrar}>
      <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
        <div className="comp-cabeza">
          <span className="etiqueta">Tap a passage to quote it</span>
          <button type="button" className="btn btn-chico" onClick={cerrar} aria-label="Close">
            ×
          </button>
        </div>
        {fuente(citar)}
      </div>
    </div>
  )
}
