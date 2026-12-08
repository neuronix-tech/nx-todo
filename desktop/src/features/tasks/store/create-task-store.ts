import { create } from "zustand"
import { persist } from "zustand/middleware"

interface CreateTaskState {
  createMore: boolean
  isExpanded: boolean
  setCreateMore: (createMore: boolean) => void
  toggleExpanded: () => void
}

export const useCreateTaskStore = create<CreateTaskState>()(
  persist(
    (set) => ({
      createMore: false,
      isExpanded: false,
      setCreateMore: (createMore) => set({ createMore }),
      toggleExpanded: () =>
        set(({ isExpanded }) => ({ isExpanded: !isExpanded })),
    }),
    {
      name: "nx-todo-create-task",
      partialize: ({ createMore, isExpanded }) => ({ createMore, isExpanded }),
    }
  )
)
