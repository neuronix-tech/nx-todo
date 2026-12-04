import { create } from "zustand"

import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import type { NewTask } from "@/types/bindings/tasks"

export type QuickPickerField =
  "status" | "priority" | "tags" | "project" | "dueDate" | "blockers"

interface TaskDialogState {
  openTaskId: string | null
  draft: Partial<NewTask> | null
  quickPicker: { taskId: string; field: QuickPickerField } | null
  openTask: (taskId: string) => void
  closeTask: () => void
  openCreate: (draft?: Partial<NewTask>) => void
  closeCreate: () => void
  openQuickPicker: (taskId: string, field: QuickPickerField) => void
  closeQuickPicker: () => void
}

export const useTaskDialogStore = create<TaskDialogState>((set) => ({
  openTaskId: null,
  draft: null,
  quickPicker: null,
  openTask: (taskId) => {
    useTaskFocusStore.getState().focusTask(taskId)
    set({ openTaskId: taskId })
  },
  closeTask: () => set({ openTaskId: null }),
  openCreate: (draft = {}) => set({ draft }),
  closeCreate: () => set({ draft: null }),
  openQuickPicker: (taskId, field) => set({ quickPicker: { taskId, field } }),
  closeQuickPicker: () => set({ quickPicker: null }),
}))
