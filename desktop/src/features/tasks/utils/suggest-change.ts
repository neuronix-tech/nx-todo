import { firstStatus } from "@/features/workflow/utils/first-status"
import type { Task } from "@/types/bindings/tasks"
import type { Status, StatusCategory } from "@/types/bindings/workflow"

export type CategoryChange =
  "markDone" | "moveToDo" | "moveToBacklog" | "moveToInactive"

export const CHANGE_CATEGORY: Record<CategoryChange, StatusCategory> = {
  markDone: "done",
  moveToDo: "open",
  moveToBacklog: "backlog",
  moveToInactive: "inactive",
}

export function suggestChange(
  tasks: Task[],
  statuses: Status[]
): CategoryChange {
  if (tasks.every(({ finishedWork }) => finishedWork !== null)) {
    return "markDone"
  }
  const notPlanned = new Set(
    statuses
      .filter(
        ({ category }) => category === "backlog" || category === "inactive"
      )
      .map(({ id }) => id)
  )
  return tasks.every(({ statusId }) => notPlanned.has(statusId))
    ? "moveToDo"
    : "moveToBacklog"
}

export function changeLabel(
  change: CategoryChange,
  statuses: Status[]
): string {
  const status = firstStatus(statuses, CHANGE_CATEGORY[change])
  return change === "markDone" ? "Mark done" : `Move to ${status?.name ?? ""}`
}
