import { create } from "zustand"

import type { Status } from "@/types/bindings/workflow"

interface StatusDialogState {
  isFormOpen: boolean
  editing: Status | null
  deleting: Status | null
  openCreate: () => void
  openEdit: (status: Status) => void
  closeForm: () => void
  openDelete: (status: Status) => void
  closeDelete: () => void
}

export const useStatusDialogStore = create<StatusDialogState>((set) => ({
  isFormOpen: false,
  editing: null,
  deleting: null,
  openCreate: () => set({ isFormOpen: true, editing: null }),
  openEdit: (editing) => set({ isFormOpen: true, editing }),
  closeForm: () => set({ isFormOpen: false }),
  openDelete: (deleting) => set({ deleting }),
  closeDelete: () => set({ deleting: null }),
}))
