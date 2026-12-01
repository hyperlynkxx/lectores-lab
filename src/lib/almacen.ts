import { abrir, derivar, deB64, idNuevo, importar, sellar } from "./cifra.ts"
import type { Abierto, Evento, Lector, Llavero, Registro, Sesion, Sobre } from "./tipos.ts"

/* La capa de datos detrás de una interfaz, para que el backend real (etapa 7) sea otra implementación y
   nada más. Hay dos:
   - `navegador`: lo publicado. Lee la semilla cifrada de `datos/` y le suma lo que se escribió en este
     navegador (localStorage). Sin servidor, lo que manda un lector lo ve Teo solo en el mismo navegador.
   - `servidor`: el servidor local de pruebas (`servidor/almacen.mjs`, por el proxy /api de vite), que es
     lo que deja probar dos lectores a la vez desde dos navegadores.
   Las dos guardan solo registros cifrados. */
export interface Almacen {
  nombre: "navegador" | "servidor"
  llavero(): Promise<Llavero>
  listar(): Promise<Registro[]>
  agregar(r: Registro): Promise<void>
}

const BASE = import.meta.env.BASE_URL
const LOCAL = "lectores-lab:registros"

async function json<T>(url: string): Promise<T> {
  const r = await fetch(url, { cache: "no-store" })
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  return (await r.json()) as T
}

export class AlmacenNavegador implements Almacen {
  nombre = "navegador" as const
  llavero() {
    return json<Llavero>(`${BASE}datos/llavero.json`)
  }
  private locales(): Registro[] {
    try {
      return JSON.parse(localStorage.getItem(LOCAL) ?? "[]") as Registro[]
    } catch {
      return []
    }
  }
  async listar() {
    const semilla = await json<Registro[]>(`${BASE}datos/registros.json`)
    const vistos = new Set(semilla.map((r) => r.id))
    return [...semilla, ...this.locales().filter((r) => !vistos.has(r.id))]
  }
  async agregar(r: Registro) {
    const todos = [...this.locales(), r]
    try {
      localStorage.setItem(LOCAL, JSON.stringify(todos))
    } catch {
      throw new Error("This browser won't let the page save anything.")
    }
  }
}

export class AlmacenServidor implements Almacen {
  nombre = "servidor" as const
  llavero() {
    return json<Llavero>("/api/llavero")
  }
  listar() {
    return json<Registro[]>("/api/registros")
  }
  async agregar(r: Registro) {
    const res = await fetch("/api/registros", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(r) })
    if (!res.ok) throw new Error(`The server didn't save it (${res.status}).`)
  }
}

/* `?almacen=servidor` en la url, o el servidor si está en dev y responde */
export function elegirAlmacen(): Almacen {
  const q = new URLSearchParams(location.search).get("almacen")
  return q === "servidor" ? new AlmacenServidor() : new AlmacenNavegador()
}

/* un código contra el llavero: una sola derivación, y se prueban todos los sobres con esa llave */
export async function entrar(almacen: Almacen, codigo: string): Promise<Sesion | null> {
  const ll = await almacen.llavero()
  const llave = await derivar(codigo, ll.sal, ll.iter)
  const deTeo: Lector[] = []
  const propios: Lector[] = []
  for (const e of ll.entradas) {
    const t = await abrir<Sobre>(llave, e.teo)
    const l = t ? null : await abrir<Sobre>(llave, e.lector)
    const s = t ?? l
    if (!s) continue
    const lector: Lector = { id: e.id, nombre: s.nombre, inventado: s.inventado, llave: await importar(deB64(s.k)) }
    ;(t ? deTeo : propios).push(lector)
  }
  if (deTeo.length) return { rol: "teo", lectores: deTeo, codigo }
  if (propios.length) return { rol: "lector", lectores: propios, codigo }
  return null
}

/* todo lo que esta sesión puede abrir, en orden */
export async function leerTodo(almacen: Almacen, sesion: Sesion): Promise<Abierto[]> {
  const regs = await almacen.listar()
  const porId = new Map(sesion.lectores.map((l) => [l.id, l]))
  const out: Abierto[] = []
  for (const r of regs) {
    const l = porId.get(r.lector)
    if (!l) continue
    const ev = await abrir<Evento>(l.llave, r)
    if (ev) out.push({ id: r.id, lector: r.lector, t: r.t, ev })
  }
  return out.sort((a, b) => a.t - b.t)
}

export async function escribir(almacen: Almacen, lector: Lector, ev: Evento): Promise<Abierto> {
  const id = idNuevo("r")
  const t = Date.now()
  const s = await sellar(lector.llave, ev)
  await almacen.agregar({ id, lector: lector.id, t, ...s })
  return { id, lector: lector.id, t, ev }
}
