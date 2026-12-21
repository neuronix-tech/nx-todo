import type { Task } from "@/types/bindings/tasks"

export function placeInStatus(
  task: Task,
  statusId: string,
  finishedIds: Set<string>
): Task {
  const isFinished = finishedIds.has(statusId)
  return {
    ...task,
    statusId,
    completedAt: isFinished
      ? (task.completedAt ?? new Date().toISOString())
      : null,
    finishedWork: isFinished ? null : task.finishedWork,
  }
}
