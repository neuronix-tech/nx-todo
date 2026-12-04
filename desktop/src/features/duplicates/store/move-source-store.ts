import { create } from "zustand"

import type { Resource } from "@/types/bindings/resources"

interface MoveSourceState {
  source: Resource | null
  openMove: (source: Resource) => void
  closeMove: () => void
}

export const useMoveSourceStore = create<MoveSourceState>((set) => ({
  source: null,
  openMove: (source) => set({ source }),
  closeMove: () => set({ source: null }),
}))
