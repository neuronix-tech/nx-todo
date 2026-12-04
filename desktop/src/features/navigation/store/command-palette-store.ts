import { create } from "zustand"

interface CommandPaletteState {
  isOpen: boolean
  opening: number
  isShortcutsOpen: boolean
  setOpen: (isOpen: boolean) => void
  setShortcutsOpen: (isShortcutsOpen: boolean) => void
}

export const useCommandPaletteStore = create<CommandPaletteState>((set) => ({
  isOpen: false,
  opening: 0,
  isShortcutsOpen: false,
  setOpen: (isOpen) =>
    set(({ opening }) => ({ isOpen, opening: isOpen ? opening + 1 : opening })),
  setShortcutsOpen: (isShortcutsOpen) => set({ isShortcutsOpen }),
}))
