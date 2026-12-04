import type { Task, TaskChange } from "@/types/bindings/tasks"

export function applyTaskChange(task: Task, change: TaskChange): Task {
  return { ...task, [change.field]: change.value }
}
