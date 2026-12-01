import { ChipEstado, HiloVista } from "../componentes/Hilo.tsx"
import { SeccionesVista } from "../componentes/Piezas.tsx"
import { useLab } from "../lib/contexto.tsx"
import { cuando } from "../lib/modelo.ts"

/* lo del lector: sus conversaciones y sus respuestas, con lo que Teo hizo con cada una */
export function Mio() {
  const { modelo } = useLab()
  const hilos = [...modelo.hilos].sort((a, b) => b.ultimo - a.ultimo)
  const resp = [...modelo.respuestas].sort((a, b) => b.ultimo - a.ultimo)
  return (
    <main className="mio">
      <div className="leer-cabeza">
        <h1 className="essay-heading">Your replies</h1>
        <p className="essay-dek">Everything you sent Teo, and what he answered. Only you and Teo can see this page.</p>
      </div>
      {resp.length > 0 && (
        <section className="mio-sec">
          <h2 className="etiqueta">Responses</h2>
          {resp.map((r) => (
            <article key={r.r.id} className="mio-resp essay-card" data-respuesta={r.r.id}>
              <div className="mio-resp-cabeza">
                <h3 className="sec-titulo">{r.r.ev.titulo || "Untitled response"}</h3>
                <ChipEstado estado={r.estado} />
              </div>
              <p className="essay-caption">Sent {cuando(r.r.t)}</p>
              {r.contra ? (
                <a className="btn btn-primario" href={`#/r/${r.r.id}`}>
                  Read Teo's answer, side by side →
                </a>
              ) : (
                <details>
                  <summary className="essay-caption">Show what you sent</summary>
                  <SeccionesVista secciones={r.r.ev.secciones} />
                </details>
              )}
            </article>
          ))}
        </section>
      )}
      <section className="mio-sec">
        <h2 className="etiqueta">Comments</h2>
        {hilos.length ? hilos.map((h) => <HiloVista key={h.raiz.id} hilo={h} />) : <p className="essay-caption">Nothing yet. Tap a passage of the text to comment on it.</p>}
      </section>
    </main>
  )
}
