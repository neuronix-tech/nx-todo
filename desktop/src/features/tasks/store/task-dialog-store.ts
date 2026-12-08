import { create } from "zustand"

import type { NewTask } from "@/types/bindings/tasks"

export type QuickPickerField =
  | "status"
  | "priority"
  | "tags"
  | "project"
  | "dueDate"
  | "blockers"
  | "merge"
  | "alarm"

interface TaskDialogState {
  draft: Partial<NewTask> | null
  opening: number
  unsaved: Partial<NewTask>
  quickPicker: { taskId: string; field: QuickPickerField } | null
  openCreate: (draft?: Partial<NewTask>) => void
  closeCreate: () => void
  keepUnsaved: (unsaved: Partial<NewTask>) => void
  openQuickPicker: (taskId: string, field: QuickPickerField) => void
  closeQuickPicker: () => void
}

export const useTaskDialogStore = create<TaskDialogState>((set) => ({
  draft: null,
  opening: 0,
  unsaved: {},
  quickPicker: null,
  openCreate: (draft = {}) =>
    set(({ opening, unsaved }) => ({
      draft: { ...draft, ...unsaved },
      opening: opening + 1,
    })),
  closeCreate: () => set({ draft: null }),
  keepUnsaved: (unsaved) => set({ unsaved }),
  openQuickPicker: (taskId, field) => set({ quickPicker: { taskId, field } }),
  closeQuickPicker: () => set({ quickPicker: null }),
}))
