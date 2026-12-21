import { create } from "zustand"

import type { TaskDraft } from "@/features/tasks/types/task-draft"
import type { NewTask } from "@/types/bindings/tasks"

const QUICK_PICKER_FIELDS = [
  "status",
  "priority",
  "tags",
  "project",
  "dueDate",
  "blockers",
  "merge",
  "alarm",
] as const

export type QuickPickerField = (typeof QUICK_PICKER_FIELDS)[number]

export function isQuickPickerField(
  value: string | undefined
): value is QuickPickerField {
  return QUICK_PICKER_FIELDS.some((field) => field === value)
}

interface TaskDialogState {
  defaults: Partial<NewTask> | null
  opening: number
  unsaved: TaskDraft | null
  quickPicker: { taskIds: string[]; field: QuickPickerField } | null
  openCreate: (defaults?: Partial<NewTask>) => void
  closeCreate: () => void
  keepUnsaved: (unsaved: TaskDraft | null) => void
  openQuickPicker: (taskIds: string[], field: QuickPickerField) => void
  closeQuickPicker: () => void
}

export const useTaskDialogStore = create<TaskDialogState>((set) => ({
  defaults: null,
  opening: 0,
  unsaved: null,
  quickPicker: null,
  openCreate: (defaults = {}) =>
    set(({ opening }) => ({ defaults, opening: opening + 1 })),
  closeCreate: () => set({ defaults: null }),
  keepUnsaved: (unsaved) => set({ unsaved }),
  openQuickPicker: (taskIds, field) => set({ quickPicker: { taskIds, field } }),
  closeQuickPicker: () => set({ quickPicker: null }),
}))
