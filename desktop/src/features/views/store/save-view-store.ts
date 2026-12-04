import { create } from "zustand"

interface SaveViewState {
  isOpen: boolean
  openSave: () => void
  closeSave: () => void
}

export const useSaveViewStore = create<SaveViewState>((set) => ({
  isOpen: false,
  openSave: () => set({ isOpen: true }),
  closeSave: () => set({ isOpen: false }),
}))
