import { useCallback } from "react"
import { SelectorAlt } from "../App.tsx"
import { Editor, type Borrador } from "../componentes/Editor.tsx"
import { FRAGMENTO, TextoFragmento } from "../componentes/Fragmento.tsx"
import { useLab } from "../lib/contexto.tsx"
import type { Ancla, Pieza } from "../lib/tipos.ts"
import { ir } from "../lib/url.ts"

/* «Quote in my response» desde la lectura: la cita espera acá hasta que el editor la toma */
const COLA = "lectores-lab:citar"
export function citarEnRespuesta(a: Ancla) {
  try {
    const xs = JSON.parse(localStorage.getItem(COLA) ?? "[]") as Ancla[]
    localStorage.setItem(COLA, JSON.stringify([...xs, a]))
  } catch {
    /* sin almacenamiento, la cita se pierde: el lector la vuelve a elegir en el editor */
  }
}

export function FuenteFragmento({ alCitar }: { alCitar: (p: Pieza) => void }) {
  return <TextoFragmento compacto seleccion={null} elegir={(a) => a && alCitar({ tipo: "cita", ancla: a })} />
}

export function Responder() {
  const { mandar, sesion } = useLab()
  const yo = sesion!.lectores[0]
  const tomarCola = useCallback((_b: Borrador, setB: (f: (b: Borrador) => Borrador) => void) => {
    let xs: Ancla[] = []
    try {
      xs = JSON.parse(localStorage.getItem(COLA) ?? "[]") as Ancla[]
      localStorage.removeItem(COLA)
    } catch {
      xs = []
    }
    if (!xs.length) return
    setB((b) => {
      const ss = b.secciones.map((s, i) => {
        if (i !== b.activa) return s
        const ps = s.piezas.filter((p, k) => !(k === s.piezas.length - 1 && p.tipo === "texto" && !p.texto.trim()))
        return { ...s, piezas: [...ps, ...xs.map((a) => ({ tipo: "cita" as const, ancla: a })), { tipo: "texto" as const, texto: "" }] }
      })
      return { ...b, secciones: ss }
    })
  }, [])
  return (
    <main className="responder">
      <div className="leer-cabeza">
        <SelectorAlt piezas={["responder"]} />
        <p className="essay-caption">A response to</p>
        <h1 className="essay-heading">{FRAGMENTO.titulo}</h1>
        <p className="essay-dek">
          Write as much as you want. Split it into sections, quote passages of the text, attach a link or a video. It stays a draft in this browser until you send it, and only Teo will read it.
        </p>
      </div>
      <Editor
        clave={`respuesta-${yo.id}`}
        conTitulo
        boton="Send to Teo"
        fuente={(citar) => <FuenteFragmento alCitar={citar} />}
        borradorInicial={tomarCola}
        enviar={async (titulo, secciones) => {
          await mandar({ tipo: "respuesta", autor: "lector", titulo, secciones })
          ir("/mio")
        }}
      />
    </main>
  )
}
