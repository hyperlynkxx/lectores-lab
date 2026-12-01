import { Fragment, useCallback, useMemo, useState, type ReactNode } from "react"
import { CitaAncla, FRAGMENTO } from "../componentes/Fragmento.tsx"
import { PiezaVista } from "../componentes/Piezas.tsx"
import { useLab } from "../lib/contexto.tsx"
import { paresDe } from "../lib/modelo.ts"
import type { Par, Seccion } from "../lib/tipos.ts"

/* La vista final de una respuesta contestada, con el formato de /r/cat-turner: dos columnas, y lo que se
   contesta subrayado del mismo color en las dos. Se arma sola de las citas de la contrarréplica (ver
   paresDe en modelo.ts). Tocar un subrayado lleva al otro. */

type Tira = { t: string; b?: 1; i?: 1 }
export function tirasDe(texto: string): Tira[] {
  const out: Tira[] = []
  const re = /\*\*(.+?)\*\*|(?<![A-Za-z0-9])_(.+?)_(?![A-Za-z0-9])/g
  let i = 0
  let m
  while ((m = re.exec(texto))) {
    if (m.index > i) out.push({ t: texto.slice(i, m.index) })
    out.push(m[1] ? { t: m[1], b: 1 } : { t: m[2], i: 1 })
    i = re.lastIndex
  }
  if (i < texto.length) out.push({ t: texto.slice(i) })
  return out
}

type Marca = { par: Par; desde: number; hasta: number }
const norm = (s: string) => s.replace(/\s+/g, " ")

function Marcado({ tiras, citas, lado, activo, tocar }: { tiras: Tira[]; citas: { par: Par; cita: string }[]; lado: "suya" | "tuya"; activo: string | null; tocar: (id: string, lado: "suya" | "tuya") => void }) {
  const plano = norm(tiras.map((x) => x.t).join(""))
  const ts = tiras.map((x) => ({ ...x, t: norm(x.t) }))
  const ms: Marca[] = []
  for (const { par, cita } of citas) {
    const i = plano.indexOf(norm(cita))
    if (i >= 0) ms.push({ par, desde: i, hasta: i + norm(cita).length })
  }
  const cortes = [...new Set([0, plano.length, ...ms.flatMap((m) => [m.desde, m.hasta])])].sort((a, b) => a - b)
  const tramos: (Tira & { m?: Marca })[] = []
  let pos = 0
  for (const tira of ts) {
    const fin = pos + tira.t.length
    for (let k = 0; k < cortes.length - 1; k++) {
      const a = Math.max(pos, cortes[k])
      const z = Math.min(fin, cortes[k + 1])
      if (z <= a) continue
      tramos.push({ t: tira.t.slice(a - pos, z - pos), b: tira.b, i: tira.i, m: ms.find((m) => m.desde <= a && z <= m.hasta) })
    }
    pos = fin
  }
  return (
    <>
      {tramos.map((x, k) => {
        let n: ReactNode = x.t
        if (x.i) n = <em>{n}</em>
        if (x.b) n = <strong>{n}</strong>
        if (!x.m) return <Fragment key={k}>{n}</Fragment>
        const id = x.m.par.id
        return (
          <mark
            key={k}
            className={`ix-mark ix-c-${x.m.par.color}${activo === id ? " activo" : ""}`}
            data-par={id}
            data-lado={lado}
            role="button"
            tabIndex={0}
            onClick={() => tocar(id, lado)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), tocar(id, lado))}
          >
            {n}
          </mark>
        )
      })}
    </>
  )
}

function Columna({ secciones, citasDe, lado, activo, tocar }: { secciones: Seccion[]; citasDe: (si: number) => { par: Par; cita: string }[]; lado: "suya" | "tuya"; activo: string | null; tocar: (id: string, lado: "suya" | "tuya") => void }) {
  return (
    <div className="essay-prose">
      {secciones.map((s, si) => (
        <Fragment key={si}>
          {s.titulo && <h3 className="ix-sub">{s.titulo}</h3>}
          {s.piezas.map((p, pi) => {
            if (p.tipo === "texto")
              return p.texto.split(/\n{2,}/).map((par, j) => (
                <p key={`${pi}-${j}`}>
                  <Marcado tiras={tirasDe(par)} citas={citasDe(si)} lado={lado} activo={activo} tocar={tocar} />
                </p>
              ))
            // en la columna de Teo, las citas de la respuesta ya están marcadas del otro lado: no se repiten
            if (p.tipo === "citaRespuesta") return null
            if (p.tipo === "cita") return <CitaAncla key={pi} ancla={p.ancla} corta />
            return <PiezaVista key={pi} p={p} />
          })}
        </Fragment>
      ))}
    </div>
  )
}

export function DosColumnas({ id }: { id: string }) {
  const { modelo, lector, sesion } = useLab()
  const r = modelo.respuestas.find((x) => x.r.id === id)
  const [activo, setActivo] = useState<string | null>(null)
  const pares = useMemo(() => (r?.contra ? paresDe(r.contra.ev) : []), [r])
  const tocar = useCallback((pid: string, lado: "suya" | "tuya") => {
    setActivo(pid)
    const otro = document.querySelector<HTMLElement>(`mark[data-par="${pid}"][data-lado="${lado === "suya" ? "tuya" : "suya"}"]`)
    otro?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [])
  if (!r) return <main className="ix"><p className="essay-prose">There is nothing here.</p></main>
  const l = lector(r.lector)
  const nombre = l?.nombre ?? "Reader"
  const aclaraciones = pares.filter((p) => !p.tuya && p.nota)
  return (
    <main className="ix" lang="en">
      <header className="ix-cabeza">
        <p className="essay-caption">
          <a href={sesion?.rol === "teo" ? "#/bandeja" : "#/mio"}>← back</a>
        </p>
        <h1 className="essay-heading">{r.r.ev.titulo || `${nombre} on ${FRAGMENTO.titulo}`}</h1>
        <p className="ix-sobre essay-prose">
          A conversation about{" "}
          <a href={FRAGMENTO.url} target="_blank" rel="noreferrer">
            <em>{FRAGMENTO.titulo}</em> ↗
          </a>
          . {r.contra ? "Tap a highlighted passage to see what answers it on the other side." : "Teo hasn't answered yet."}
          {l?.inventado && (
            <>
              {" "}
              <span className="inventado">invented reader</span>
            </>
          )}
        </p>
      </header>
      <div className={`ix-columnas${r.contra ? "" : " sola"}`}>
        <section className="ix-col" aria-label={nombre}>
          <h2 className="ix-quien">{nombre}</h2>
          <Columna secciones={r.r.ev.secciones} citasDe={(si) => pares.filter((p) => p.suya.seccion === si).map((p) => ({ par: p, cita: p.suya.cita }))} lado="suya" activo={activo} tocar={tocar} />
        </section>
        {r.contra && (
          <section className="ix-col" aria-label="Teo">
            <h2 className="ix-quien">Teo</h2>
            <Columna secciones={r.contra.ev.secciones} citasDe={(si) => pares.filter((p) => p.tuya?.seccion === si).map((p) => ({ par: p, cita: p.tuya!.cita }))} lado="tuya" activo={activo} tocar={tocar} />
            {aclaraciones.length > 0 && (
              <aside className="ix-aclaraciones" aria-label="Clarifications">
                {aclaraciones.map((par) => (
                  <div key={par.id} className="ix-aclaracion">
                    <p className="ix-aclaracion-cita">
                      <mark className={`ix-mark ix-c-${par.color}${activo === par.id ? " activo" : ""}`} data-par={par.id} data-lado="tuya" role="button" tabIndex={0} onClick={() => tocar(par.id, "tuya")}>
                        {par.suya.cita}
                      </mark>
                    </p>
                    <p className="ix-aclaracion-nota">{par.nota}</p>
                  </div>
                ))}
              </aside>
            )}
          </section>
        )}
      </div>
    </main>
  )
}
