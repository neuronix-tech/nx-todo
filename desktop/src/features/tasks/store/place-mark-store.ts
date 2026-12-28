import { create } from "zustand"

interface PlaceMarkState {
  taskIds: string[]
  turn: number
  mark: (taskIds: string[]) => void
  takeTurn: () => number
}

export const usePlaceMarkStore = create<PlaceMarkState>((set, get) => ({
  taskIds: [],
  turn: 0,
  mark: (taskIds) => {
    if (taskIds.length === 0) return
    set(({ turn }) => ({ taskIds: [...new Set(taskIds)], turn: turn + 1 }))
  },
  takeTurn: () => {
    set(({ turn }) => ({ turn: turn + 1 }))
    return get().turn
  },
}))
