import { useState, type FormEvent } from "react"
import { useLab } from "./lib/contexto.tsx"
import { ir, ponerAlt, useAlt, useUrl, type Alt, type Pieza } from "./lib/url.ts"
import { Leer } from "./vistas/Leer.tsx"
import { Responder } from "./vistas/Responder.tsx"
import { Mio } from "./vistas/Mio.tsx"
import { Bandeja } from "./vistas/Bandeja.tsx"
import { DosColumnas } from "./vistas/DosColumnas.tsx"
import { Decidir } from "./vistas/Decidir.tsx"

function Puerta() {
  const { entrarCon, cargando } = useLab()
  const [codigo, setCodigo] = useState("")
  const [error, setError] = useState(false)
  const [abriendo, setAbriendo] = useState(false)
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (!codigo.trim()) return
    setAbriendo(true)
    setError(false)
    const ok = await entrarCon(codigo)
    setAbriendo(false)
    if (!ok) setError(true)
  }
  return (
    <main className="puerta">
      <form onSubmit={enviar} className="puerta-caja">
        <h1 className="essay-heading">A private reading</h1>
        <p className="essay-prose" style={{ color: "var(--muted-foreground)", margin: 0 }}>
          This page opens with the code Teo sent you.
        </p>
        <input
          className="campo"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          placeholder="code"
          aria-label="Code"
          autoFocus
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        <button className="btn btn-primario" type="submit" disabled={abriendo || cargando || !codigo.trim()}>
          {abriendo || cargando ? "Opening…" : "Open"}
        </button>
        {error && <p className="puerta-error">That code doesn't open anything here.</p>}
      </form>
    </main>
  )
}

const NOMBRES: Record<Pieza, string> = { comentar: "Comments", responder: "Response editor", companion: "Companion", bandeja: "Inbox" }

/* el selector de alternativas: visible siempre, una fila por pieza que la pantalla usa */
export function SelectorAlt({ piezas }: { piezas: Pieza[] }) {
  return (
    <div className="selector-alt" aria-label="Design variants">
      {piezas.map((p) => (
        <FilaAlt key={p} pieza={p} />
      ))}
    </div>
  )
}
function FilaAlt({ pieza }: { pieza: Pieza }) {
  const alt = useAlt(pieza)
  return (
    <div className="selector-fila" role="radiogroup" aria-label={NOMBRES[pieza]}>
      <span className="selector-nombre">{NOMBRES[pieza]}</span>
      {(["a", "b", "c"] as Alt[]).map((a) => (
        <button
          key={a}
          type="button"
          role="radio"
          aria-checked={alt === a}
          className={`selector-op${alt === a ? " activo" : ""}`}
          data-pieza={pieza}
          data-alt={a}
          onClick={() => ponerAlt(pieza, a)}
        >
          {a.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

function Barra() {
  const { sesion, salir, almacen } = useLab()
  const { partes } = useUrl()
  const aca = partes[0] ?? ""
  const teo = sesion?.rol === "teo"
  const yo = sesion?.rol === "lector" ? sesion.lectores[0] : null
  const link = (ruta: string, texto: string, activo: boolean) => (
    <a href={`#${ruta}`} className={`barra-link${activo ? " activo" : ""}`}>
      {texto}
    </a>
  )
  return (
    <header className="barra">
      <div className="barra-izq">
        <span className="barra-marca">hyperlynkx · lab</span>
        <nav className="barra-nav">
          {link("/", "Read", aca === "")}
          {!teo && link("/responder", "Write a response", aca === "responder")}
          {!teo && link("/mio", "Your replies", aca === "mio" || aca === "r")}
          {teo && link("/bandeja", "Inbox", aca === "bandeja" || aca === "r")}
          {teo && link("/decidir", "Decide", aca === "decidir")}
        </nav>
      </div>
      <div className="barra-der">
        {yo && (
          <span className="barra-quien">
            {yo.nombre} {yo.inventado && <span className="inventado">invented reader</span>}
          </span>
        )}
        {teo && <span className="barra-quien">Teo</span>}
        {almacen.nombre === "servidor" && <span className="inventado">local server</span>}
        <button className="btn btn-chico" type="button" onClick={salir}>
          Lock
        </button>
      </div>
    </header>
  )
}

export function App() {
  const { sesion } = useLab()
  const { partes } = useUrl()
  if (!sesion) return <Puerta />
  const teo = sesion.rol === "teo"
  const [r0, r1] = partes
  let vista
  if (r0 === "responder" && !teo) vista = <Responder />
  else if (r0 === "mio" && !teo) vista = <Mio />
  else if (r0 === "bandeja" && teo) vista = <Bandeja />
  else if (r0 === "decidir" && teo) vista = <Decidir />
  else if (r0 === "r" && r1) vista = <DosColumnas id={r1} />
  else if (r0 && r0 !== "leer") {
    // una ruta que este código no abre: no dice si existe
    ir("/")
    vista = <Leer />
  } else vista = <Leer />
  return (
    <>
      <Barra />
      {vista}
    </>
  )
}
