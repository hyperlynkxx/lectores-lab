/* El cifrado, con el esquema de /r/cat-turner de hyperlynkx: AES-GCM con una llave que sale del código
   por PBKDF2. Se agrega un sobre: cada lector tiene una llave de datos propia, guardada dos veces en el
   llavero, una cerrada con su código y otra con el de Teo. Lo que escribe el lector y lo que le contesta
   Teo va cerrado con esa llave, así que el código de un lector abre solo lo suyo y el de Teo abre todo.
   Corre igual en el navegador y en node (webcrypto), sin dependencias. */

export type Sellado = { iv: string; ct: string }

const c = globalThis.crypto
export const aB64 = (u: Uint8Array) => btoa(String.fromCharCode(...u))
export const deB64 = (s: string) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0)) as Uint8Array<ArrayBuffer>
export const azar = (n: number) => c.getRandomValues(new Uint8Array(n))
export const idNuevo = (pre: string) => `${pre}-${Array.from(azar(6), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 10)}`

/* el código se normaliza: minúsculas, sin espacios a los costados */
export const normalizar = (codigo: string) => codigo.trim().toLowerCase()

export async function derivar(codigo: string, sal: string, iter: number): Promise<CryptoKey> {
  const base = await c.subtle.importKey("raw", new TextEncoder().encode(normalizar(codigo)), "PBKDF2", false, ["deriveKey"])
  return c.subtle.deriveKey({ name: "PBKDF2", salt: deB64(sal), iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, [
    "encrypt",
    "decrypt",
  ])
}

export const importar = (crudo: Uint8Array<ArrayBuffer>) => c.subtle.importKey("raw", crudo, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"])

export async function sellar(llave: CryptoKey, dato: unknown): Promise<Sellado> {
  const iv = azar(12)
  const ct = await c.subtle.encrypt({ name: "AES-GCM", iv }, llave, new TextEncoder().encode(JSON.stringify(dato)))
  return { iv: aB64(iv), ct: aB64(new Uint8Array(ct)) }
}

/* devuelve null si la llave no abre: así se prueba un código contra todo el llavero sin excepciones */
export async function abrir<T>(llave: CryptoKey, s: Sellado): Promise<T | null> {
  try {
    const plano = await c.subtle.decrypt({ name: "AES-GCM", iv: deB64(s.iv) }, llave, deB64(s.ct))
    return JSON.parse(new TextDecoder().decode(plano)) as T
  } catch {
    return null
  }
}

/* un código para dictar: tres palabras y cuatro números (64³ × 10⁴, unos 2.600 millones) */
const PALABRAS = (
  "luna marea ceibo faro brasa nube trigo delta cobre lince junco rio sauce bruma ancla cumbre " +
  "piedra lago musgo grano cauce hoja ola duna nido barro pampa cerro nieve sal miel humo " +
  "ambar arce boj cedro coral eco fragua gaviota hielo isla jade kiwi lirio mimbre nogal olmo " +
  "pino quebracho roble seda tala uva vela yerba zorzal alba bosque caña fresno llama oro puma"
).split(" ")
export function codigoNuevo(): string {
  const r = c.getRandomValues(new Uint32Array(4))
  return `${PALABRAS[r[0] % 64]}-${PALABRAS[r[1] % 64]}-${PALABRAS[r[2] % 64]}-${String(r[3] % 10000).padStart(4, "0")}`
}
