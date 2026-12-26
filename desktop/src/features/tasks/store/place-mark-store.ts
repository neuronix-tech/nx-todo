import { create } from "zustand"

interface PlaceMarkState {
  taskIds: string[]
  mark: (taskIds: string[]) => void
}

export const usePlaceMarkStore = create<PlaceMarkState>((set) => ({
  taskIds: [],
  mark: (taskIds) => set({ taskIds: [...new Set(taskIds)] }),
}))
