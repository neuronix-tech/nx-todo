import { create } from "zustand"

import type { Automation } from "@/types/bindings/automations"

interface AutomationDialogState {
  deleting: Automation | null
  openDelete: (automation: Automation) => void
  closeDelete: () => void
}

export const useAutomationDialogStore = create<AutomationDialogState>(
  (set) => ({
    deleting: null,
    openDelete: (deleting) => set({ deleting }),
    closeDelete: () => set({ deleting: null }),
  })
)
