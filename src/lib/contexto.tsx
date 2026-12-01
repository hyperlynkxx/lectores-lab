import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { elegirAlmacen, entrar, escribir, leerTodo, type Almacen } from "./almacen.ts"
import { armarModelo, type Modelo } from "./modelo.ts"
import type { Abierto, Evento, Lector, Sesion } from "./tipos.ts"

type Lab = {
  almacen: Almacen
  sesion: Sesion | null
  eventos: Abierto[]
  modelo: Modelo
  cargando: boolean
  entrarCon: (codigo: string) => Promise<boolean>
  salir: () => void
  /* escribe un evento con la llave de un lector: el propio si es lector, el que corresponda si es Teo */
  mandar: (ev: Evento, lectorId?: string) => Promise<Abierto>
  lector: (id: string) => Lector | undefined
  refrescar: () => Promise<void>
}

const Ctx = createContext<Lab | null>(null)
const GUARDADO = "lectores-lab:codigo"

export function LabProvider({ children }: { children: ReactNode }) {
  const almacen = useMemo(elegirAlmacen, [])
  const [sesion, setSesion] = useState<Sesion | null>(null)
  const [eventos, setEventos] = useState<Abierto[]>([])
  const [cargando, setCargando] = useState(true)

  const refrescarCon = useCallback(async (s: Sesion) => setEventos(await leerTodo(almacen, s)), [almacen])

  const entrarCon = useCallback(
    async (codigo: string) => {
      const s = await entrar(almacen, codigo).catch(() => null)
      if (!s) return false
      try {
        sessionStorage.setItem(GUARDADO, codigo)
      } catch {
        /* sin almacenamiento, se pide de nuevo al recargar */
      }
      await refrescarCon(s)
      setSesion(s)
      return true
    },
    [almacen, refrescarCon]
  )

  // si esta pestaña ya usó un código, entra solo
  useEffect(() => {
    let codigo: string | null = null
    try {
      codigo = sessionStorage.getItem(GUARDADO)
    } catch {
      codigo = null
    }
    if (!codigo) return void setCargando(false)
    entrarCon(codigo).finally(() => setCargando(false))
  }, [entrarCon])

  // con el servidor local, lo de otros lectores aparece solo
  useEffect(() => {
    if (!sesion || almacen.nombre !== "servidor") return
    const t = setInterval(() => void refrescarCon(sesion), 3000)
    return () => clearInterval(t)
  }, [sesion, almacen, refrescarCon])

  const salir = useCallback(() => {
    try {
      sessionStorage.removeItem(GUARDADO)
    } catch {
      /* nada */
    }
    setSesion(null)
    setEventos([])
  }, [])

  const mandar = useCallback(
    async (ev: Evento, lectorId?: string) => {
      if (!sesion) throw new Error("No session")
      const l = lectorId ? sesion.lectores.find((x) => x.id === lectorId) : sesion.lectores[0]
      if (!l) throw new Error("Unknown reader")
      const a = await escribir(almacen, l, ev)
      setEventos((xs) => [...xs, a])
      return a
    },
    [almacen, sesion]
  )

  const modelo = useMemo(() => armarModelo(eventos), [eventos])
  const valor: Lab = {
    almacen,
    sesion,
    eventos,
    modelo,
    cargando,
    entrarCon,
    salir,
    mandar,
    lector: (id) => sesion?.lectores.find((l) => l.id === id),
    refrescar: async () => {
      if (sesion) await refrescarCon(sesion)
    },
  }
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useLab() {
  const v = useContext(Ctx)
  if (!v) throw new Error("useLab fuera de LabProvider")
  return v
}
