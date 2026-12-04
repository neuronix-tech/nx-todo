import { create } from "zustand"

interface CommandPaletteState {
  isOpen: boolean
  isShortcutsOpen: boolean
  setOpen: (isOpen: boolean) => void
  setShortcutsOpen: (isShortcutsOpen: boolean) => void
}

export const useCommandPaletteStore = create<CommandPaletteState>((set) => ({
  isOpen: false,
  isShortcutsOpen: false,
  setOpen: (isOpen) => set({ isOpen }),
  setShortcutsOpen: (isShortcutsOpen) => set({ isShortcutsOpen }),
}))
