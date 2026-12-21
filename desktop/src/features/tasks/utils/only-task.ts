import type { Task } from "@/types/bindings/tasks"

import { errorToast } from "@/components/feedback/form-toast"

export function onlyTask(tasks: Task[], action: string): Task | null {
  const [task] = tasks
  if (tasks.length === 1 && task) return task
  if (tasks.length > 1) {
    errorToast(
      `You can ${action} only one task at a time.`,
      `You selected ${tasks.length} tasks. Select one and try again.`
    )
  }
  return null
}
