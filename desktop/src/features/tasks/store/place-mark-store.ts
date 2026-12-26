import { create } from "zustand"

interface PlaceMarkState {
  taskIds: string[]
  mark: (taskIds: string[]) => void
}

export const usePlaceMarkStore = create<PlaceMarkState>((set) => ({
  taskIds: [],
  mark: (taskIds) => {
    if (taskIds.length > 0) set({ taskIds: [...new Set(taskIds)] })
  },
}))
