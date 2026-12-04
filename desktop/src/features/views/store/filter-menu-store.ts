import { create } from "zustand"

interface FilterMenuState {
  isOpen: boolean
  opening: number
  initialSearch: string
  setOpen: (isOpen: boolean, initialSearch?: string) => void
}

export const useFilterMenuStore = create<FilterMenuState>((set) => ({
  isOpen: false,
  opening: 0,
  initialSearch: "",
  setOpen: (isOpen, initialSearch = "") =>
    set(({ opening }) => ({
      isOpen,
      initialSearch,
      opening: opening + (isOpen ? 1 : 0),
    })),
}))
