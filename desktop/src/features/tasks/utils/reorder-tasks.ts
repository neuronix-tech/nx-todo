import { placeInStatus } from "@/features/tasks/utils/place-in-status"
import type { Task } from "@/types/bindings/tasks"

interface Place {
  statusId: string
  nextTaskId: string | null
}

export function reorderTasks(
  tasks: Task[],
  ids: string[],
  { statusId, nextTaskId }: Place,
  finishedIds: Set<string>
): Task[] {
  const byId = new Map(tasks.map((task) => [task.id, task]))
  const moved = ids
    .map((id) => byId.get(id))
    .filter((task) => task !== undefined)
    .map((task) => placeInStatus(task, statusId, finishedIds))
  const movedIds = new Set(ids)
  const others = tasks.filter(({ id }) => !movedIds.has(id))
  const nextIndex = others.findIndex(({ id }) => id === nextTaskId)
  const index = nextIndex === -1 ? others.length : nextIndex
  return [...others.slice(0, index), ...moved, ...others.slice(index)]
}
