import { create } from "zustand"

import type { PaletteScope } from "@/features/navigation/types/palette-scope"

interface CommandPaletteState {
  isOpen: boolean
  opening: number
  startScope: PaletteScope | null
  isShortcutsOpen: boolean
  setOpen: (isOpen: boolean) => void
  openAt: (scope: PaletteScope) => void
  setShortcutsOpen: (isShortcutsOpen: boolean) => void
}

export const useCommandPaletteStore = create<CommandPaletteState>((set) => ({
  isOpen: false,
  opening: 0,
  startScope: null,
  isShortcutsOpen: false,
  setOpen: (isOpen) =>
    set(({ opening }) => ({
      isOpen,
      opening: isOpen ? opening + 1 : opening,
      startScope: null,
    })),
  openAt: (startScope) =>
    set(({ opening }) => ({ isOpen: true, opening: opening + 1, startScope })),
  setShortcutsOpen: (isShortcutsOpen) => set({ isShortcutsOpen }),
}))
