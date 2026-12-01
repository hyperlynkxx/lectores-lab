import { Fragment, type ReactNode } from "react"
import type { Pieza, Seccion } from "../lib/tipos.ts"
import { CitaAncla } from "./Fragmento.tsx"

/* texto con **negrita** y _cursiva_, nada más: lo que el lector escribe no se interpreta como html */
export function Marcado({ texto }: { texto: string }) {
  const out: ReactNode[] = []
  const re = /\*\*(.+?)\*\*|(?<![A-Za-z0-9])_(.+?)_(?![A-Za-z0-9])/g
  let i = 0
  let m
  let k = 0
  while ((m = re.exec(texto))) {
    if (m.index > i) out.push(texto.slice(i, m.index))
    out.push(m[1] ? <strong key={k++}>{m[1]}</strong> : <em key={k++}>{m[2]}</em>)
    i = re.lastIndex
  }
  if (i < texto.length) out.push(texto.slice(i))
  return <>{out}</>
}

/* el id de un video de YouTube, de cualquiera de sus formas de link */
export function youtubeDe(url: string): string | null {
  try {
    const u = new URL(url.trim())
    const h = u.hostname.replace(/^www\.|^m\./, "")
    if (h === "youtu.be") return u.pathname.slice(1).split("/")[0] || null
    if (h === "youtube.com" || h === "youtube-nocookie.com") {
      if (u.searchParams.get("v")) return u.searchParams.get("v")
      const m = /^\/(shorts|embed|live)\/([\w-]{6,})/.exec(u.pathname)
      if (m) return m[2]
    }
  } catch {
    return null
  }
  return null
}
export const dominio = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export function PiezaVista({ p }: { p: Pieza }) {
  if (p.tipo === "texto")
    return (
      <>
        {p.texto.split(/\n{2,}/).map((par, i) => (
          <p key={i}>
            <Marcado texto={par} />
          </p>
        ))}
      </>
    )
  if (p.tipo === "cita") return <CitaAncla ancla={p.ancla} />
  if (p.tipo === "citaRespuesta")
    return (
      <blockquote className="cita-ancla tipo-respuesta">
        <span className="etiqueta">from the response</span>
        <span className="cita-texto">{p.cita.texto}</span>
      </blockquote>
    )
  if (p.tipo === "link")
    return (
      <a className="adjunto-link" href={p.url} target="_blank" rel="noreferrer noopener">
        <span className="adjunto-dominio">{dominio(p.url)}</span>
        <span className="adjunto-titulo">{p.titulo}</span>
      </a>
    )
  return (
    <figure className="adjunto-video">
      <div className="adjunto-video-marco">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(p.youtube)}`}
          title={p.titulo}
          loading="lazy"
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
      <figcaption className="essay-caption">{p.titulo}</figcaption>
    </figure>
  )
}

export function SeccionesVista({ secciones, h = "h3" }: { secciones: Seccion[]; h?: "h3" | "h2" }) {
  const H = h
  return (
    <div className="essay-prose secciones">
      {secciones.map((s, i) => (
        <Fragment key={i}>
          {s.titulo && <H className="sec-titulo">{s.titulo}</H>}
          {s.piezas.map((p, j) => (
            <PiezaVista key={j} p={p} />
          ))}
        </Fragment>
      ))}
    </div>
  )
}
