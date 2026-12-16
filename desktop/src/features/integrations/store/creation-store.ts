import { create } from "zustand"
import { persist } from "zustand/middleware"

const REMEMBERED = 3

interface CreationState {
  recent: string[]
  rememberCreation: (id: string) => void
}

export const useCreationStore = create<CreationState>()(
  persist(
    (set) => ({
      recent: [],
      rememberCreation: (id) =>
        set(({ recent }) => ({
          recent: [id, ...recent.filter((one) => one !== id)].slice(
            0,
            REMEMBERED
          ),
        })),
    }),
    { name: "nx-todo-recent-creations" }
  )
)
