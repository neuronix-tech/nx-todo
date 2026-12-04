import type { PropertyChange } from "@/features/tasks/types/property-change"
import type { Task } from "@/types/bindings/tasks"

export function applyTaskChange(task: Task, change: PropertyChange): Task {
  return { ...task, [change.field]: change.value }
}
