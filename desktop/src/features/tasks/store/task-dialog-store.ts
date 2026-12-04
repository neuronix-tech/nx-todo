import { create } from "zustand"

import type { NewTask } from "@/types/bindings/tasks"

export type QuickPickerField =
  "status" | "priority" | "tags" | "project" | "dueDate" | "blockers" | "merge"

interface TaskDialogState {
  draft: Partial<NewTask> | null
  opening: number
  quickPicker: { taskId: string; field: QuickPickerField } | null
  openCreate: (draft?: Partial<NewTask>) => void
  closeCreate: () => void
  openQuickPicker: (taskId: string, field: QuickPickerField) => void
  closeQuickPicker: () => void
}

export const useTaskDialogStore = create<TaskDialogState>((set) => ({
  draft: null,
  opening: 0,
  quickPicker: null,
  openCreate: (draft = {}) =>
    set(({ opening }) => ({ draft, opening: opening + 1 })),
  closeCreate: () => set({ draft: null }),
  openQuickPicker: (taskId, field) => set({ quickPicker: { taskId, field } }),
  closeQuickPicker: () => set({ quickPicker: null }),
}))
