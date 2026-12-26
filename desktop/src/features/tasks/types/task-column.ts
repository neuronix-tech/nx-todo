import type { QuickPickerField } from "@/features/tasks/store/task-dialog-store"

export interface TaskColumn {
  id: string
  label: string
  className: string
  field?: QuickPickerField
}
