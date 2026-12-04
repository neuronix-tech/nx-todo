import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

export function openBlockers(
  task: Task,
  tasks: Task[],
  statuses: Status[]
): Task[] {
  const finished = new Set(
    statuses
      .filter(({ category }) => category === "done" || category === "archived")
      .map((status) => status.id)
  )
  return tasks.filter(
    (other) =>
      task.blockerIds.includes(other.id) && !finished.has(other.statusId)
  )
}
