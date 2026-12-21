import { create } from "zustand"

import type { Status, StatusCategory } from "@/types/bindings/workflow"

interface StatusDialogState {
  isFormOpen: boolean
  editing: Status | null
  category: StatusCategory
  deleting: Status | null
  openCreate: (category: StatusCategory) => void
  openEdit: (status: Status) => void
  closeForm: () => void
  openDelete: (status: Status) => void
  closeDelete: () => void
}

export const useStatusDialogStore = create<StatusDialogState>((set) => ({
  isFormOpen: false,
  editing: null,
  category: "active",
  deleting: null,
  openCreate: (category) => set({ isFormOpen: true, editing: null, category }),
  openEdit: (editing) =>
    set({ isFormOpen: true, editing, category: editing.category }),
  closeForm: () => set({ isFormOpen: false }),
  openDelete: (deleting) => set({ deleting }),
  closeDelete: () => set({ deleting: null }),
}))
