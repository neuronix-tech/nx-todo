import { firstStatus } from "@/features/workflow/utils/first-status"
import type { Task } from "@/types/bindings/tasks"
import type { Status, StatusCategory } from "@/types/bindings/workflow"

export type SuggestedChange = "markDone" | "moveToDo" | "moveToBacklog"

export const SUGGESTED_CATEGORY: Record<SuggestedChange, StatusCategory> = {
  markDone: "done",
  moveToDo: "open",
  moveToBacklog: "backlog",
}

export function suggestChange(
  tasks: Task[],
  statuses: Status[]
): SuggestedChange {
  if (tasks.every(({ finishedWork }) => finishedWork !== null)) {
    return "markDone"
  }
  const backlog = new Set(
    statuses
      .filter(({ category }) => category === "backlog")
      .map(({ id }) => id)
  )
  return tasks.every(({ statusId }) => backlog.has(statusId))
    ? "moveToDo"
    : "moveToBacklog"
}

export function suggestionLabel(
  suggestion: SuggestedChange,
  statuses: Status[]
): string {
  const status = firstStatus(statuses, SUGGESTED_CATEGORY[suggestion])
  return suggestion === "markDone"
    ? "Mark done"
    : `Move to ${status?.name ?? ""}`
}
