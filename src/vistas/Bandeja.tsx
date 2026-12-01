import { Fragment, useMemo, useState } from "react"
import { SelectorAlt } from "../App.tsx"
import { Editor } from "../componentes/Editor.tsx"
import { CitaAncla, TextoFragmento, type Marca } from "../componentes/Fragmento.tsx"
import { ChipEstado, HiloVista } from "../componentes/Hilo.tsx"
import { SeccionesVista } from "../componentes/Piezas.tsx"
import { useLab } from "../lib/contexto.tsx"
import { bloqueDe, cuando, esperaTeo, respuestaEspera, type Estado, type Hilo, type Respuesta } from "../lib/modelo.ts"
import type { Abierto, Ancla, Pieza } from "../lib/tipos.ts"
import { ir, useAlt } from "../lib/url.ts"

/* La bandeja de Teo: todo lo que mandaron los lectores, con aprobar, dejar de lado y contestar. Contestar
   una respuesta entera abre el editor con la respuesta del lector como fuente de citas, y al mandar se arma
   sola la vista de dos columnas. */

type Item =
  | { tipo: "hilo"; id: string; lector: string; t: number; estado: Estado; espera: boolean; h: Hilo }
  | { tipo: "resp"; id: string; lector: string; t: number; estado: Estado; espera: boolean; r: Respuesta }
  | { tipo: "preg"; id: string; lector: string; t: number; estado: Estado; espera: boolean; p: Abierto & { ev: { tipo: "pregunta"; ancla: Ancla; texto: string } } }
type Filtro = "espera" | "todo" | "aprobado" | "descartado"

function useItems() {
  const { modelo } = useLab()
  return useMemo(() => {
    const xs: Item[] = [
      ...modelo.hilos.map((h): Item => ({ tipo: "hilo", id: h.raiz.id, lector: h.lector, t: h.ultimo, estado: h.estado, espera: esperaTeo(h), h })),
      ...modelo.respuestas.map((r): Item => ({ tipo: "resp", id: r.r.id, lector: r.lector, t: r.ultimo, estado: r.estado, espera: respuestaEspera(r), r })),
      ...modelo.preguntas.map((p): Item => ({ tipo: "preg", id: p.id, lector: p.lector, t: p.t, estado: "pendiente", espera: false, p })),
    ]
    return xs.sort((a, b) => Number(b.espera) - Number(a.espera) || b.t - a.t)
  }, [modelo])
}
const pasa = (f: Filtro) => (i: Item) => (f === "todo" ? true : f === "espera" ? i.espera : i.estado === f)
const resumen = (i: Item) =>
  i.tipo === "hilo" ? i.h.mensajes[i.h.mensajes.length - 1].ev.texto : i.tipo === "resp" ? i.r.r.ev.titulo || "Untitled response" : i.p.ev.texto
const clase = (i: Item) => (i.tipo === "hilo" ? "Comment" : i.tipo === "resp" ? "Response" : "Companion question")

function Quien({ id }: { id: string }) {
  const { lector } = useLab()
  const l = lector(id)
  return (
    <span className="quien">
      {l?.nombre ?? "Reader"} {l?.inventado && <span className="inventado">invented</span>}
    </span>
  )
}

/* la respuesta del lector, con cada oración tocable para citarla en la contrarréplica */
function FuenteRespuesta({ r, alCitar }: { r: Respuesta; alCitar: (p: Pieza) => void }) {
  return (
    <div className="essay-prose fuente-resp">
      {r.r.ev.secciones.map((s, si) => (
        <Fragment key={si}>
          {s.titulo && <h3 className="sec-titulo">{s.titulo}</h3>}
          {s.piezas.map((p, pi) =>
            p.tipo === "texto" ? (
              p.texto.split(/\n{2,}/).map((par, j) => (
                <p key={`${pi}-${j}`}>
                  {par
                    .replace(/\*\*|(?<![A-Za-z0-9])_|_(?![A-Za-z0-9])/g, "")
                    .split(/(?<=[.!?]["”’)]*)\s+(?=[A-Z"“‘(])/)
                    .map((o, k) => (
                      <Fragment key={k}>
                        <span className="fx-oracion" role="button" tabIndex={0} onClick={() => alCitar({ tipo: "citaRespuesta", cita: { respuesta: r.r.id, seccion: si, texto: o } })}>
                          {o}
                        </span>{" "}
                      </Fragment>
                    ))}
                </p>
              ))
            ) : p.tipo === "cita" ? (
              <CitaAncla key={pi} ancla={p.ancla} corta />
            ) : null
          )}
        </Fragment>
      ))}
    </div>
  )
}

function Contestar({ r, cerrar }: { r: Respuesta; cerrar: () => void }) {
  const { mandar } = useLab()
  return (
    <div className="contestar">
      <p className="essay-caption">Quote what you are answering: each quote becomes a coloured pair in the side-by-side view.</p>
      <Editor
        clave={`contra-${r.r.id}`}
        conTitulo={false}
        boton="Send the answer"
        fuente={(citar) => <FuenteRespuesta r={r} alCitar={citar} />}
        pie={
          <button type="button" className="btn btn-chico" onClick={cerrar}>
            Close
          </button>
        }
        enviar={async (_t, secciones) => {
          await mandar({ tipo: "contrarreplica", autor: "teo", a: r.r.id, secciones, pares: [] }, r.lector)
          if (r.estado !== "aprobado") await mandar({ tipo: "estado", autor: "teo", de: r.r.id, estado: "aprobado" }, r.lector)
          ir(`/r/${r.r.id}`)
        }}
      />
    </div>
  )
}

function Detalle({ i }: { i: Item }) {
  const { mandar } = useLab()
  const [contestando, setContestando] = useState(false)
  if (i.tipo === "hilo") return <HiloVista hilo={i.h} />
  if (i.tipo === "preg")
    return (
      <div className="hilo">
        <CitaAncla ancla={i.p.ev.ancla} corta />
        <p className="msj-texto">{i.p.ev.texto}</p>
        <p className="essay-caption">Asked the companion {cuando(i.p.t)}. It answers these when the live server runs (stage 7).</p>
      </div>
    )
  const r = i.r
  const estado = (e: Estado) => mandar({ tipo: "estado", autor: "teo", de: r.r.id, estado: e }, r.lector)
  return (
    <div className="detalle-resp">
      <h3 className="sec-titulo">{r.r.ev.titulo || "Untitled response"}</h3>
      <SeccionesVista secciones={r.r.ev.secciones} />
      <div className="hilo-pie">
        <ChipEstado estado={r.estado} />
        {r.estado !== "aprobado" && (
          <button type="button" className="btn btn-chico btn-ok" onClick={() => estado("aprobado")}>
            Approve
          </button>
        )}
        {r.estado !== "descartado" && (
          <button type="button" className="btn btn-chico btn-no" onClick={() => estado("descartado")}>
            Set aside
          </button>
        )}
        {r.contra ? (
          <a className="btn btn-chico btn-primario" href={`#/r/${r.r.id}`}>
            Side by side →
          </a>
        ) : (
          !contestando && (
            <button type="button" className="btn btn-chico btn-primario" onClick={() => setContestando(true)}>
              Answer
            </button>
          )
        )}
      </div>
      {contestando && <Contestar r={r} cerrar={() => setContestando(false)} />}
    </div>
  )
}

function Filtros({ f, setF, items }: { f: Filtro; setF: (f: Filtro) => void; items: Item[] }) {
  const ops: [Filtro, string][] = [
    ["espera", "Waiting"],
    ["todo", "All"],
    ["aprobado", "Approved"],
    ["descartado", "Set aside"],
  ]
  return (
    <div className="filtros" role="tablist">
      {ops.map(([k, t]) => (
        <button key={k} type="button" role="tab" aria-selected={f === k} className={`filtro${f === k ? " activo" : ""}`} onClick={() => setF(k)}>
          {t} <span className="filtro-n">{items.filter(pasa(k)).length}</span>
        </button>
      ))}
    </div>
  )
}

/* A · Correo: la lista a la izquierda y lo abierto a la derecha */
function Correo({ items }: { items: Item[] }) {
  const [f, setF] = useState<Filtro>("espera")
  const [abierto, setAbierto] = useState<string | null>(null)
  const xs = items.filter(pasa(f))
  const sel = items.find((i) => i.id === abierto)
  return (
    <div className={`correo${sel ? " con-detalle" : ""}`}>
      <div className="correo-lista">
        <Filtros f={f} setF={setF} items={items} />
        {xs.map((i) => (
          <button key={i.id} type="button" className={`correo-fila${abierto === i.id ? " activa" : ""}${i.espera ? " espera" : ""}`} data-item={i.id} onClick={() => setAbierto(i.id)}>
            <span className="correo-arriba">
              <Quien id={i.lector} />
              <span className="essay-caption">{cuando(i.t)}</span>
            </span>
            <span className="etiqueta">{clase(i)}</span>
            <span className="correo-resumen">{resumen(i)}</span>
          </button>
        ))}
        {!xs.length && <p className="essay-caption">Nothing here.</p>}
      </div>
      <div className="correo-detalle">
        {sel ? (
          <>
            <button type="button" className="btn btn-chico correo-volver" onClick={() => setAbierto(null)}>
              ← Inbox
            </button>
            <p className="etiqueta">
              {clase(sel)} · <Quien id={sel.lector} />
            </p>
            <Detalle key={sel.id} i={sel} />
          </>
        ) : (
          <p className="essay-caption">Open something on the left.</p>
        )}
      </div>
    </div>
  )
}

/* B · Columnas: lo que espera, lo aprobado y lo dejado de lado, con las acciones a mano */
function Columnas({ items }: { items: Item[] }) {
  const { mandar } = useLab()
  const [abierto, setAbierto] = useState<string | null>(null)
  const sel = items.find((i) => i.id === abierto)
  const cols: [string, (i: Item) => boolean][] = [
    ["Waiting for you", (i) => i.espera || (i.estado === "pendiente" && i.tipo !== "preg")],
    ["Approved", (i) => i.estado === "aprobado" && !i.espera],
    ["Set aside", (i) => i.estado === "descartado"],
  ]
  const poner = (i: Item, e: Estado) => mandar({ tipo: "estado", autor: "teo", de: i.id, estado: e }, i.lector)
  return (
    <>
      <div className="columnas">
        {cols.map(([t, f]) => {
          const xs = items.filter((i) => i.tipo !== "preg" && f(i))
          return (
            <section key={t} className="columna" aria-label={t}>
              <h2 className="etiqueta">
                {t} · {xs.length}
              </h2>
              {xs.map((i) => (
                <article key={i.id} className="col-tarjeta essay-card" data-item={i.id}>
                  <div className="correo-arriba">
                    <Quien id={i.lector} />
                    <span className="etiqueta">{clase(i)}</span>
                  </div>
                  {i.tipo === "hilo" && <CitaAncla ancla={i.h.raiz.ev.ancla} corta />}
                  <p className="correo-resumen">{resumen(i)}</p>
                  <div className="hilo-pie">
                    {i.estado !== "aprobado" && (
                      <button type="button" className="btn btn-chico btn-ok" onClick={() => poner(i, "aprobado")}>
                        Approve
                      </button>
                    )}
                    {i.estado !== "descartado" && (
                      <button type="button" className="btn btn-chico btn-no" onClick={() => poner(i, "descartado")}>
                        Set aside
                      </button>
                    )}
                    <button type="button" className="btn btn-chico" onClick={() => setAbierto(i.id)}>
                      Open
                    </button>
                  </div>
                </article>
              ))}
            </section>
          )
        })}
      </div>
      {items.some((i) => i.tipo === "preg") && (
        <section className="mio-sec">
          <h2 className="etiqueta">Companion questions</h2>
          {items.filter((i) => i.tipo === "preg").map((i) => (
            <div key={i.id} className="col-pregunta">
              <Quien id={i.lector} /> · {resumen(i)}
            </div>
          ))}
        </section>
      )}
      {sel && (
        <div className="modal" role="dialog" aria-label={clase(sel)} onClick={() => setAbierto(null)}>
          <div className="modal-caja" onClick={(e) => e.stopPropagation()}>
            <div className="comp-cabeza">
              <span className="etiqueta">
                {clase(sel)} · <Quien id={sel.lector} />
              </span>
              <button type="button" className="btn btn-chico" onClick={() => setAbierto(null)} aria-label="Close">
                ×
              </button>
            </div>
            <Detalle key={sel.id} i={sel} />
          </div>
        </div>
      )}
    </>
  )
}

/* C · Sobre el texto: el fragmento con lo de todos encima; las respuestas enteras, arriba */
function SobreTexto({ items }: { items: Item[] }) {
  const { modelo } = useLab()
  const [sel, setSel] = useState<Ancla | null>(null)
  const [abierta, setAbierta] = useState<string | null>(null)
  const marcas = useMemo(() => {
    const m = new Map<string, Marca>()
    for (const [id, hs] of modelo.porAncla) m.set(id, { n: hs.length, espera: hs.some(esperaTeo) })
    return m
  }, [modelo])
  const resps = items.filter((i): i is Extract<Item, { tipo: "resp" }> => i.tipo === "resp")
  const delBloque = sel ? modelo.hilos.filter((h) => bloqueDe(h.raiz.ev.ancla.id) === bloqueDe(sel.id)) : []
  const r = resps.find((x) => x.id === abierta)
  return (
    <div className={`sobre-texto${sel ? " con-panel" : ""}`}>
      <div className="tira-resps">
        {resps.map((i) => (
          <button key={i.id} type="button" className={`tira-resp essay-card${i.espera ? " espera" : ""}${abierta === i.id ? " activa" : ""}`} data-item={i.id} onClick={() => setAbierta(abierta === i.id ? null : i.id)}>
            <Quien id={i.lector} />
            <span className="correo-resumen">{resumen(i)}</span>
            <ChipEstado estado={i.r.contra ? "aprobado" : i.estado} />
          </button>
        ))}
      </div>
      {r && (
        <div className="essay-card sobre-resp">
          <Detalle key={r.id} i={r} />
        </div>
      )}
      <p className="essay-caption">Numbers on the text are conversations; a dot means one is waiting for you. Tap a passage to open them.</p>
      <TextoFragmento seleccion={sel} elegir={setSel} marcas={marcas} />
      {sel && (
        <aside className="panel-hilos" aria-label="Conversations on this paragraph">
          <div className="comp-cabeza">
            <span className="etiqueta">On this paragraph</span>
            <button type="button" className="btn btn-chico" onClick={() => setSel(null)} aria-label="Close">
              ×
            </button>
          </div>
          {delBloque.length ? delBloque.map((h) => <HiloVista key={h.raiz.id} hilo={h} />) : <p className="essay-caption">No one has commented here.</p>}
        </aside>
      )}
    </div>
  )
}

export function Bandeja() {
  const alt = useAlt("bandeja")
  const items = useItems()
  const esperan = items.filter((i) => i.espera).length
  return (
    <main className={`bandeja alt-bandeja-${alt}`}>
      <div className="leer-cabeza ancha">
        <SelectorAlt piezas={["bandeja", "responder"]} />
        <h1 className="essay-heading">Inbox</h1>
        <p className="essay-dek">
          {esperan} waiting for you · {items.length} in all. Readers who are test data are marked <span className="inventado">invented</span>.
        </p>
      </div>
      {alt === "a" && <Correo items={items} />}
      {alt === "b" && <Columnas items={items} />}
      {alt === "c" && <SobreTexto items={items} />}
    </main>
  )
}
