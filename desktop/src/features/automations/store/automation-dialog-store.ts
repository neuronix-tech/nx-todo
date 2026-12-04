import { create } from "zustand"

import type { Automation } from "@/types/bindings/automations"

interface AutomationDialogState {
  isFormOpen: boolean
  editing: Automation | null
  deleting: Automation | null
  openCreate: () => void
  openEdit: (automation: Automation) => void
  closeForm: () => void
  openDelete: (automation: Automation) => void
  closeDelete: () => void
}

export const useAutomationDialogStore = create<AutomationDialogState>(
  (set) => ({
    isFormOpen: false,
    editing: null,
    deleting: null,
    openCreate: () => set({ isFormOpen: true, editing: null }),
    openEdit: (editing) => set({ isFormOpen: true, editing }),
    closeForm: () => set({ isFormOpen: false }),
    openDelete: (deleting) => set({ deleting }),
    closeDelete: () => set({ deleting: null }),
  })
)
