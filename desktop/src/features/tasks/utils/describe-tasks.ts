import { countOf } from "@/lib/format/count-of"
import type { Task } from "@/types/bindings/tasks"

export function describeTasks(tasks: Pick<Task, "title">[]): string {
  const [only] = tasks
  return tasks.length === 1 && only
    ? only.title
    : countOf(tasks.length, "tasks")
}
