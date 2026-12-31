import { create } from "zustand"
import { persist } from "zustand/middleware"

interface UnsavedTitle {
  taskId: string
  title: string
}

interface UnsavedTitleState {
  unsaved: UnsavedTitle | null
  keep: (unsaved: UnsavedTitle) => void
  forget: () => void
}

export const useUnsavedTitleStore = create<UnsavedTitleState>()(
  persist(
    (set) => ({
      unsaved: null,
      keep: (unsaved) => set({ unsaved }),
      forget: () => set({ unsaved: null }),
    }),
    {
      name: "nx-todo-unsaved-title",
      partialize: ({ unsaved }) => ({ unsaved }),
    }
  )
)
