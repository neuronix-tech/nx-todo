import type { Task } from "@/types/bindings/tasks"

export function taskCode(task: Task): string {
  return `NX-${task.number}`
}
