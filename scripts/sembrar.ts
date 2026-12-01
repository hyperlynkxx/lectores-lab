// sembrar.ts · cifra la semilla y escribe `public/datos/llavero.json` y `public/datos/registros.json`
//
// Lo en claro vive afuera del repo, que es público: `~/.kx/lectores-lab/semilla.json` (lo arma
// `armar-semilla.mjs`, ahí mismo) y `~/.kx/lectores-lab/codigos.json`, uno por lector y uno de Teo. Si
// falta un código, se genera y se guarda ahí. Al repo entra solo lo cifrado: ni nombres ni ids legibles.
//
//   node scripts/sembrar.ts            (node 24 corre TypeScript sin compilar)

import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { aB64, azar, codigoNuevo, derivar, idNuevo, sellar } from "../src/lib/cifra.ts"
import type { Entrada, Evento, Llavero, Registro } from "../src/lib/tipos.ts"

const DIR = process.env.LECTORES_LAB_DIR ?? join(homedir(), ".kx", "lectores-lab")
const ITER = 210000

type EvSemilla = { ref: string; t: number; ev: Evento }
type LectorSemilla = { clave: string; nombre: string; inventado: boolean; eventos: EvSemilla[] }
type Codigos = { teo: string; lectores: Record<string, { nombre: string; codigo: string; inventado: boolean }> }

const semilla = JSON.parse(readFileSync(join(DIR, "semilla.json"), "utf8")) as { lectores: LectorSemilla[] }
const fc = join(DIR, "codigos.json")
const codigos: Codigos = existsSync(fc) ? JSON.parse(readFileSync(fc, "utf8")) : { teo: codigoNuevo(), lectores: {} }
for (const l of semilla.lectores) codigos.lectores[l.clave] ??= { nombre: l.nombre, codigo: codigoNuevo(), inventado: l.inventado }
writeFileSync(fc, JSON.stringify(codigos, null, 2) + "\n")

const sal = aB64(azar(16))
const llaveTeo = await derivar(codigos.teo, sal, ITER)

// los refs legibles de la semilla se cambian por ids opacos, y las referencias entre eventos también
const ids = new Map<string, string>()
for (const l of semilla.lectores) for (const e of l.eventos) ids.set(e.ref, idNuevo("r"))
const id = (ref: string) => ids.get(ref) ?? ref

const entradas: Entrada[] = []
const registros: Registro[] = []
for (const l of semilla.lectores) {
  const crudo = azar(32)
  const llave = await crypto.subtle.importKey("raw", crudo, { name: "AES-GCM", length: 256 }, false, ["encrypt"])
  const sobre = { k: aB64(crudo), nombre: l.nombre, inventado: l.inventado }
  const llaveLector = await derivar(codigos.lectores[l.clave].codigo, sal, ITER)
  const eid = idNuevo("l")
  entradas.push({ id: eid, lector: await sellar(llaveLector, sobre), teo: await sellar(llaveTeo, sobre) })
  for (const e of l.eventos) {
    const ev = structuredClone(e.ev) as Evento
    if (ev.tipo === "comentario" && ev.hilo) ev.hilo = id(ev.hilo)
    if (ev.tipo === "estado") ev.de = id(ev.de)
    if (ev.tipo === "contrarreplica") {
      ev.a = id(ev.a)
      for (const s of ev.secciones) for (const p of s.piezas) if (p.tipo === "citaRespuesta") p.cita.respuesta = id(p.cita.respuesta)
    }
    registros.push({ id: id(e.ref), lector: eid, t: e.t, ...(await sellar(llave, ev)) })
  }
}
// el orden del archivo no dice de quién es cada cosa
entradas.sort((a, b) => a.id.localeCompare(b.id))
registros.sort((a, b) => a.t - b.t)

const llavero: Llavero = { v: 1, iter: ITER, sal, entradas }
mkdirSync("public/datos", { recursive: true })
writeFileSync("public/datos/llavero.json", JSON.stringify(llavero) + "\n")
writeFileSync("public/datos/registros.json", JSON.stringify(registros) + "\n")
console.log(`${entradas.length} lectores, ${registros.length} registros, cifrados. Los códigos, en ${fc}`)
