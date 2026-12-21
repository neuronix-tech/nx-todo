import { create } from "zustand"

import type { Tag } from "@/types/bindings/tags"

interface TagDialogState {
  isOpen: boolean
  editing: Tag | null
  openCreate: () => void
  openEdit: (tag: Tag) => void
  close: () => void
}

export const useTagDialogStore = create<TagDialogState>((set) => ({
  isOpen: false,
  editing: null,
  openCreate: () => set({ isOpen: true, editing: null }),
  openEdit: (editing) => set({ isOpen: true, editing }),
  close: () => set({ isOpen: false }),
}))
