import { create } from "zustand"

interface FilterMenuState {
  isOpen: boolean
  setOpen: (isOpen: boolean) => void
}

export const useFilterMenuStore = create<FilterMenuState>((set) => ({
  isOpen: false,
  setOpen: (isOpen) => set({ isOpen }),
}))
