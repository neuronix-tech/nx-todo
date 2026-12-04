import { create } from "zustand"

import type { AutomationDraft } from "@/features/automations/types/automation-draft"

interface AutomationDraftState {
  drafts: Record<string, AutomationDraft>
  keepDraft: (id: string, draft: AutomationDraft) => void
  forgetDraft: (id: string) => void
}

export const useAutomationDraftStore = create<AutomationDraftState>((set) => ({
  drafts: {},
  keepDraft: (id, draft) =>
    set(({ drafts }) => ({ drafts: { ...drafts, [id]: draft } })),
  forgetDraft: (id) =>
    set(({ drafts }) => ({
      drafts: Object.fromEntries(
        Object.entries(drafts).filter(([current]) => current !== id)
      ),
    })),
}))
