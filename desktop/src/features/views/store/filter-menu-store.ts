import { create } from "zustand"

interface FilterMenuState {
  isOpen: boolean
  opening: number
  setOpen: (isOpen: boolean) => void
}

export const useFilterMenuStore = create<FilterMenuState>((set) => ({
  isOpen: false,
  opening: 0,
  setOpen: (isOpen) =>
    set(({ opening }) => ({ isOpen, opening: opening + (isOpen ? 1 : 0) })),
}))
