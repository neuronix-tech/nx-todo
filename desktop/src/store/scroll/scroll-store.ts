import { create } from "zustand"

export interface ScrollPlace {
  top: number
  left: number
}

interface ScrollState {
  places: Record<string, ScrollPlace>
  keep: (key: string, place: ScrollPlace) => void
}

export const useScrollStore = create<ScrollState>((set) => ({
  places: {},
  keep: (key, place) =>
    set(({ places }) => ({ places: { ...places, [key]: place } })),
}))
