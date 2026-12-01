import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// base de GitHub Pages; el /api va al servidor local de pruebas (servidor/almacen.mjs) cuando corre
export default defineConfig({
  base: "/lectores-lab/",
  plugins: [react()],
  server: { port: 5191, proxy: { "/api": "http://localhost:5192" } },
  preview: { port: 5193, proxy: { "/api": "http://localhost:5192" } },
})
