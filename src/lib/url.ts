import { useSyncExternalStore } from "react"

/* La ruta va en el hash (#/bandeja), así GitHub Pages no necesita 404.html; las alternativas van en el
   query (?alt=b, o una por pieza: ?comentar=a&responder=c), así un link a una alternativa se comparte. */

const suscribir = (f: () => void) => {
  window.addEventListener("hashchange", f)
  window.addEventListener("popstate", f)
  window.addEventListener("lab:url", f)
  return () => {
    window.removeEventListener("hashchange", f)
    window.removeEventListener("popstate", f)
    window.removeEventListener("lab:url", f)
  }
}
const ahora = () => location.hash + "|" + location.search

export function useUrl() {
  useSyncExternalStore(suscribir, ahora)
  const ruta = location.hash.replace(/^#/, "") || "/"
  return { ruta, partes: ruta.split("/").filter(Boolean), q: new URLSearchParams(location.search) }
}

export const ir = (ruta: string) => {
  location.hash = ruta
}

export type Pieza = "comentar" | "responder" | "companion" | "bandeja"
export type Alt = "a" | "b" | "c"
export const PIEZAS: Pieza[] = ["comentar", "responder", "companion", "bandeja"]

export function altDe(q: URLSearchParams, pieza: Pieza): Alt {
  const v = q.get(pieza) ?? q.get("alt") ?? "a"
  return v === "b" || v === "c" ? v : "a"
}

export function useAlt(pieza: Pieza): Alt {
  const { q } = useUrl()
  return altDe(q, pieza)
}

export function ponerAlt(pieza: Pieza, alt: Alt) {
  const q = new URLSearchParams(location.search)
  q.set(pieza, alt)
  q.delete("alt")
  // el resto de las piezas conserva lo que tenía por ?alt
  history.replaceState(null, "", `${location.pathname}?${q.toString()}${location.hash}`)
  window.dispatchEvent(new Event("lab:url"))
}

/* un link a una alternativa, conservando el almacén elegido */
export function linkAlt(ruta: string, pieza: Pieza, alt: Alt) {
  const q = new URLSearchParams()
  const alm = new URLSearchParams(location.search).get("almacen")
  if (alm) q.set("almacen", alm)
  q.set(pieza, alt)
  return `${location.pathname}?${q.toString()}#${ruta}`
}
