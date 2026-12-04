import type { TableSort } from "@/features/tasks/types/table-sort"
import type { TaskColumn } from "@/features/tasks/types/task-column"
import type { Task } from "@/types/bindings/tasks"

export function sortByColumn(
  tasks: Task[],
  columns: TaskColumn[],
  sort: TableSort | null
): Task[] {
  const column = columns.find((current) => current.id === sort?.columnId)
  if (!column || !sort) return tasks
  const sign = sort.direction === "ascending" ? 1 : -1
  return tasks.toSorted((first, second) => {
    const a = column.sortValue(first)
    const b = column.sortValue(second)
    if (a === b) return 0
    return a < b ? -sign : sign
  })
}
