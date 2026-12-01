import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./estilos/base.css"
import "./estilos/lab.css"
import { LabProvider } from "./lib/contexto.tsx"
import { App } from "./App.tsx"

// el tema sigue al sistema, con la clase .dark de hyperlynkx
const oscuro = matchMedia("(prefers-color-scheme: dark)")
const tema = () => document.documentElement.classList.toggle("dark", oscuro.matches)
tema()
oscuro.addEventListener("change", tema)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LabProvider>
      <App />
    </LabProvider>
  </StrictMode>
)
