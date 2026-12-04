import type { Task } from "@/types/bindings/tasks"

export function taskCode(task: Pick<Task, "number">): string {
  return `NX-${task.number}`
}
