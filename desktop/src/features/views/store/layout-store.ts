import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { ViewLayout } from "@/types/bindings/views"

interface LayoutState {
  layout: ViewLayout
  setLayout: (layout: ViewLayout) => void
}

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      layout: "board",
      setLayout: (layout) => set({ layout }),
    }),
    { name: "nx-todo-layout" }
  )
)
