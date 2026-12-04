import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { ViewConfig } from "@/types/bindings/views"

interface ViewState {
  pages: Record<string, ViewConfig>
  changePage: (path: string, config: ViewConfig) => void
  resetPage: (path: string) => void
}

export const useViewStore = create<ViewState>()(
  persist(
    (set) => ({
      pages: {},
      changePage: (path, config) =>
        set(({ pages }) => ({ pages: { ...pages, [path]: config } })),
      resetPage: (path) =>
        set(({ pages }) => ({
          pages: Object.fromEntries(
            Object.entries(pages).filter(([current]) => current !== path)
          ),
        })),
    }),
    { name: "nx-todo-page-filters" }
  )
)
