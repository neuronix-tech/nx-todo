import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

export function openBlockers(
  task: Task,
  tasks: Task[],
  statuses: Status[]
): Task[] {
  const finished = finishedStatusIds(statuses)
  return tasks.filter(
    (other) =>
      task.blockerIds.includes(other.id) && !finished.has(other.statusId)
  )
}
