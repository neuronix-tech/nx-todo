import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "@/styles/globals.css"
import { startTheme } from "@/store/theme/theme-store"
import { AppProviders } from "@/providers/app-providers"
import { AppRouter } from "@/app/app-router"

const root = document.getElementById("root")
if (!root) throw new Error("The root element is missing.")

startTheme()

createRoot(root).render(
  <StrictMode>
    <AppProviders>
      <AppRouter />
    </AppProviders>
  </StrictMode>
)
