import { insertBeside } from "@/features/tasks/utils/insert-beside"
import { placeInStatus } from "@/features/tasks/utils/place-in-status"
import type { Neighbor, Task } from "@/types/bindings/tasks"

interface Place {
  statusId: string
  neighbor: Neighbor
}

export function reorderTasks(
  tasks: Task[],
  ids: string[],
  { statusId, neighbor }: Place,
  finishedIds: Set<string>
): Task[] {
  const movedIds = new Set(ids)
  const moved = tasks
    .filter(({ id }) => movedIds.has(id))
    .map((task) => placeInStatus(task, statusId, finishedIds))
  return insertBeside(tasks, moved, neighbor, ({ id }) => id)
}
