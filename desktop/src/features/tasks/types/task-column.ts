import type { QuickPickerField } from "@/features/tasks/store/task-dialog-store"
import type { Task } from "@/types/bindings/tasks"

export interface TaskColumn {
  id: string
  label: string
  className: string
  field?: QuickPickerField
  sortValue?: (task: Task) => string | number
}
