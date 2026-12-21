import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "@/styles/globals.css"
import { useViewStore } from "@/features/views/store/view-store"
import { ignoreStillPointer } from "@/lib/pointer/ignore-still-pointer"
import { startTheme } from "@/store/theme/theme-store"
import { AppProviders } from "@/providers/app-providers"
import { AppRouter } from "@/app/app-router"

const root = document.getElementById("root")
if (!root) throw new Error("The root element is missing.")

startTheme()
ignoreStillPointer()

function render(container: HTMLElement) {
  createRoot(container).render(
    <StrictMode>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </StrictMode>
  )
}

void Promise.resolve(useViewStore.persist.rehydrate()).then(() => render(root))
