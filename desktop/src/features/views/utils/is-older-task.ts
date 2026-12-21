import type { Task } from "@/types/bindings/tasks"

export interface FinishedRule {
  finishedIds: Set<string>
  since: string | null
}

export function isOlderTask(
  { statusId, completedAt, updatedAt }: Task,
  { finishedIds, since }: FinishedRule
): boolean {
  if (since === null || !finishedIds.has(statusId)) return false
  return (completedAt ?? updatedAt) < since
}
