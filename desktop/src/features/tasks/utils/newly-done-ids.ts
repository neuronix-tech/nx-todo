import type { ChangeRecord } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

export function newlyDoneIds(
  { previous }: ChangeRecord,
  statusId: string | null,
  statuses: Status[]
): string[] {
  const doneIds = new Set(
    statuses.filter(({ category }) => category === "done").map(({ id }) => id)
  )
  if (statusId === null || !doneIds.has(statusId)) return []
  return previous.flatMap(({ taskId, value }) =>
    value.kind === "place" && !doneIds.has(value.value.statusId) ? taskId : []
  )
}
