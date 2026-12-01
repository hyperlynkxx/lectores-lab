import { useState, type FormEvent } from "react"
import { useLab } from "../lib/contexto.tsx"
import { cuando, type Hilo as THilo, type Estado } from "../lib/modelo.ts"
import type { Ancla } from "../lib/tipos.ts"
import { CitaAncla } from "./Fragmento.tsx"

export function ChipEstado({ estado }: { estado: Estado }) {
  const txt = estado === "aprobado" ? "approved" : estado === "descartado" ? "set aside" : "waiting for Teo"
  return <span className={`chip chip-${estado}`}>{txt}</span>
}

/* lo que escribe un lector o Teo: un campo y un botón; se manda con ctrl+enter también */
export function Composer({
  placeholder,
  enviar,
  cancelar,
  boton = "Send",
  autoFocus,
}: {
  placeholder: string
  enviar: (texto: string) => Promise<void>
  cancelar?: () => void
  boton?: string
  autoFocus?: boolean
}) {
  const [texto, setTexto] = useState("")
  const [mandando, setMandando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ok = async (e?: FormEvent) => {
    e?.preventDefault()
    if (!texto.trim() || mandando) return
    setMandando(true)
    setError(null)
    try {
      await enviar(texto.trim())
      setTexto("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "It didn't go through.")
    } finally {
      setMandando(false)
    }
  }
  return (
    <form className="composer" onSubmit={ok}>
      <textarea
        className="campo"
        rows={3}
        placeholder={placeholder}
        value={texto}
        autoFocus={autoFocus}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void ok()
        }}
      />
      <div className="composer-pie">
        {error && <span className="puerta-error">{error}</span>}
        {cancelar && (
          <button type="button" className="btn btn-chico" onClick={cancelar}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primario btn-chico" disabled={!texto.trim() || mandando}>
          {mandando ? "Sending…" : boton}
        </button>
      </div>
    </form>
  )
}

/* un hilo entero: el pasaje, los mensajes, y lo que se puede hacer según quién mira */
export function HiloVista({ hilo, conCita = true, compacto }: { hilo: THilo; conCita?: boolean; compacto?: boolean }) {
  const { sesion, lector, mandar } = useLab()
  const teo = sesion?.rol === "teo"
  const l = lector(hilo.lector)
  const nombre = l?.nombre ?? "Reader"
  const ancla = hilo.raiz.ev.ancla
  const estado = (e: Estado) => mandar({ tipo: "estado", autor: "teo", de: hilo.raiz.id, estado: e }, hilo.lector)
  const contestar = async (texto: string) => {
    await mandar({ tipo: "comentario", autor: teo ? "teo" : "lector", ancla, texto, hilo: hilo.raiz.id }, hilo.lector)
    // contestar es aprobar: lo que Teo contesta queda aprobado
    if (teo && hilo.estado === "pendiente") await estado("aprobado")
  }
  return (
    <div className={`hilo${compacto ? " compacto" : ""}`} data-hilo={hilo.raiz.id} data-estado={hilo.estado}>
      {conCita && <CitaAncla ancla={ancla} corta />}
      <ol className="hilo-mensajes">
        {hilo.mensajes.map((m) => (
          <li key={m.id} className={`msj msj-${m.ev.autor}`}>
            <div className="msj-cabeza">
              <span className="msj-quien">
                {m.ev.autor === "teo" ? "Teo" : nombre}
                {m.ev.autor === "lector" && l?.inventado && <span className="inventado">invented</span>}
              </span>
              <span className="msj-hora">{cuando(m.t)}</span>
            </div>
            <p className="msj-texto">{m.ev.texto}</p>
          </li>
        ))}
      </ol>
      <div className="hilo-pie">
        <ChipEstado estado={hilo.estado} />
        {teo && hilo.estado !== "aprobado" && (
          <button type="button" className="btn btn-chico btn-ok" onClick={() => estado("aprobado")}>
            Approve
          </button>
        )}
        {teo && hilo.estado !== "descartado" && (
          <button type="button" className="btn btn-chico btn-no" onClick={() => estado("descartado")}>
            Set aside
          </button>
        )}
      </div>
      {hilo.estado !== "descartado" && (
        <Composer placeholder={teo ? `Answer ${nombre}…` : "Reply…"} boton={teo ? "Answer" : "Reply"} enviar={contestar} />
      )}
    </div>
  )
}

/* un comentario nuevo sobre un pasaje */
export function NuevoComentario({ ancla, listo, cancelar }: { ancla: Ancla; listo: () => void; cancelar: () => void }) {
  const { mandar } = useLab()
  return (
    <div className="nuevo-comentario">
      <CitaAncla ancla={ancla} corta />
      <Composer
        autoFocus
        placeholder="What do you want to tell Teo about this?"
        boton="Send to Teo"
        cancelar={cancelar}
        enviar={async (texto) => {
          await mandar({ tipo: "comentario", autor: "lector", ancla, texto })
          listo()
        }}
      />
      <p className="essay-caption">Only you and Teo can read this.</p>
    </div>
  )
}
