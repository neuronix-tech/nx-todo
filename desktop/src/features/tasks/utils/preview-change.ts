import type { PropertyChange } from "@/features/tasks/types/property-change"
import { applyTaskChange } from "@/features/tasks/utils/apply-task-change"
import { placeInStatus } from "@/features/tasks/utils/place-in-status"
import type { Task } from "@/types/bindings/tasks"

export function previewChange(
  tasks: Task[],
  ids: string[],
  change: PropertyChange,
  finishedIds: Set<string>
): Task[] {
  const changing = new Set(ids)
  if (change.field !== "statusId") {
    return tasks.map((task) =>
      changing.has(task.id) ? applyTaskChange(task, change) : task
    )
  }
  const statusId = change.value
  return tasks.map((task) =>
    changing.has(task.id) && task.statusId !== statusId
      ? placeInStatus(task, statusId, finishedIds)
      : task
  )
}
