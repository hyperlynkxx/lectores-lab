import { useEffect, useState } from "react"
import { DECIDIDO, PIEZAS_DECIDIR, PREGUNTAS } from "../datos/decisiones.ts"
import { linkAlt } from "../lib/url.ts"

/* /decidir: lo primero que abre Teo. Cada pieza con sus tres alternativas lado a lado, lo decidido solo,
   y las casillas, guardadas en este navegador y exportables. En castellano: lo lee Teo. */
const CLAVE = "lectores-lab:decidir"

/* las capturas de docs/capturas/ (las saca pruebas/capturas.cjs, solo con lectores inventados) */
const CAPTURAS = import.meta.glob("../../docs/capturas/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>
const captura = (n: string) => CAPTURAS[`../../docs/capturas/${n}.png`]
type Respuestas = Record<string, { opcion?: string; nota?: string }>

export function Decidir() {
  const [rs, setRs] = useState<Respuestas>(() => {
    try {
      return JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Respuestas
    } catch {
      return {}
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(rs))
    } catch {
      /* sin almacenamiento, exportar igual funciona */
    }
  }, [rs])
  const poner = (id: string, x: { opcion?: string; nota?: string }) => setRs((r) => ({ ...r, [id]: { ...r[id], ...x } }))
  const exportar = () => {
    const dato = { kx: "lectores-lab-decisiones", fecha: new Date().toISOString(), respuestas: rs }
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([JSON.stringify(dato, null, 2)], { type: "application/json" }))
    a.download = `lectores-lab-decisiones-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const hechas = PREGUNTAS.filter((p) => rs[p.id]?.opcion).length
  return (
    <main className="decidir" lang="es">
      <div className="leer-cabeza ancha">
        <h1 className="essay-heading">Decidir</h1>
        <p className="essay-dek">
          Lo que armó la corrida, para que elijas. Cada alternativa abre en su link con tu código; las casillas quedan en este navegador y se exportan a un json. {hechas} de {PREGUNTAS.length} respondidas.
        </p>
      </div>

      {PIEZAS_DECIDIR.map((p) => (
        <section key={p.pieza} className="dec-pieza" data-pieza={p.pieza}>
          <h2 className="dec-titulo">
            <span className="etiqueta">Etapa {p.etapa}</span> {p.nombre}
          </h2>
          <div className="dec-alts">
            {p.alternativas.map((a) => (
              <a key={a.alt} className={`dec-alt essay-card${p.recomendada === a.alt ? " recomendada" : ""}`} href={linkAlt(a.ruta, p.pieza, a.alt)}>
                <span className="dec-letra">{a.alt.toUpperCase()}</span>
                <strong>{a.nombre}</strong>
                {p.recomendada === a.alt && <span className="chip chip-aprobado">la que recomiendo</span>}
                <span className="dec-capturas">
                  {captura(`${p.pieza}-${a.alt}-compu`) && <img src={captura(`${p.pieza}-${a.alt}-compu`)} alt={`${a.nombre} en la computadora`} loading="lazy" />}
                  {captura(`${p.pieza}-${a.alt}-celu`) && <img className="celu" src={captura(`${p.pieza}-${a.alt}-celu`)} alt={`${a.nombre} en el celular`} loading="lazy" />}
                </span>
                <span className="dec-que">{a.que}</span>
                <span className="essay-caption">Abrir →</span>
              </a>
            ))}
          </div>
          <p className="dec-porque">
            <strong>Por qué recomiendo la {p.recomendada.toUpperCase()}:</strong> {p.porque}
          </p>
        </section>
      ))}

      <section className="dec-pieza">
        <h2 className="dec-titulo">Tus casillas</h2>
        {PREGUNTAS.map((q) => (
          <fieldset key={q.id} className="dec-pregunta" data-pregunta={q.id}>
            <legend>{q.que}</legend>
            <div className="dec-opciones">
              {q.opciones.map((o) => (
                <label key={o} className={`dec-op${rs[q.id]?.opcion === o ? " activa" : ""}`}>
                  <input type="radio" name={q.id} checked={rs[q.id]?.opcion === o} onChange={() => poner(q.id, { opcion: o })} />
                  {o}
                </label>
              ))}
            </div>
            <input className="campo" placeholder="Nota (opcional)" value={rs[q.id]?.nota ?? ""} onChange={(e) => poner(q.id, { nota: e.target.value })} />
          </fieldset>
        ))}
        <button type="button" className="btn btn-primario" onClick={exportar}>
          Exportar las decisiones (json)
        </button>
      </section>

      <section className="dec-pieza">
        <h2 className="dec-titulo">Lo que decidí sola</h2>
        <ol className="dec-decidido">
          {DECIDIDO.map((d) => (
            <li key={d.que}>
              <strong>{d.que}</strong> {d.porque}
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
