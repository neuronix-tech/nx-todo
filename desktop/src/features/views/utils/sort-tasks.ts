import { PRIORITIES } from "@/features/tasks/constants/priorities"
import type { Task } from "@/types/bindings/tasks"
import type { ViewSort } from "@/types/bindings/views"

const NO_DUE_DATE = "9999-12-31"

function priorityRank(task: Task): number {
  return PRIORITIES.findIndex((priority) => priority.value === task.priority)
}

function dueKey(task: Task): string {
  return task.dueDate ?? NO_DUE_DATE
}

export function sortTasks(tasks: Task[], sort: ViewSort): Task[] {
  switch (sort) {
    case "manual":
      return tasks
    case "priority":
      return tasks.toSorted((a, b) => priorityRank(a) - priorityRank(b))
    case "dueDate":
      return tasks.toSorted((a, b) => dueKey(a).localeCompare(dueKey(b)))
    case "newest":
      return tasks.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}
