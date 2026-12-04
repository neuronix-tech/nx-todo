import { create } from "zustand"
import { persist } from "zustand/middleware"

export type Theme = "light" | "dark" | "system"

const STORAGE_KEY = "nx-todo-theme"
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)")

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
}

export const useThemeStore = create<ThemeState>()(
  persist((set) => ({ theme: "dark", setTheme: (theme) => set({ theme }) }), {
    name: STORAGE_KEY,
  })
)

export function isDarkTheme(theme: Theme): boolean {
  return theme === "system" ? darkQuery.matches : theme === "dark"
}

function applyTheme() {
  const { theme } = useThemeStore.getState()
  document.documentElement.classList.toggle("dark", isDarkTheme(theme))
}

export function startTheme() {
  applyTheme()
  useThemeStore.subscribe(applyTheme)
  darkQuery.addEventListener("change", applyTheme)
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) void useThemeStore.persist.rehydrate()
  })
}
