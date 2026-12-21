import { create } from "zustand"

interface QuickViewState {
  isOpen: boolean
  toggle: () => void
  close: () => void
}

export const useQuickViewStore = create<QuickViewState>((set) => ({
  isOpen: false,
  toggle: () => set(({ isOpen }) => ({ isOpen: !isOpen })),
  close: () => set({ isOpen: false }),
}))
