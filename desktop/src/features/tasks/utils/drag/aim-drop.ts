import type { TaskDrop } from "@/features/tasks/types/task-drop"
import type { Neighbor } from "@/types/bindings/tasks"

interface DropColumn {
  statusId: string
  taskIds: string[]
}

interface Pointed {
  taskId: string
  isAfter: boolean
}

interface Aim {
  column: DropColumn
  pointed: Pointed | null
  isOverHeader: boolean
  draggedIds: Set<string>
  hasOnlyOwnTasks: boolean
}

function findLine(
  taskIds: string[],
  pointed: Pointed | null,
  isOverHeader: boolean
): Neighbor | null {
  if (pointed) {
    return {
      taskId: pointed.taskId,
      edge: pointed.isAfter ? "after" : "before",
    }
  }
  const taskId = isOverHeader ? taskIds[0] : taskIds.at(-1)
  return taskId ? { taskId, edge: isOverHeader ? "before" : "after" } : null
}

function findNeighbor(
  taskIds: string[],
  line: Neighbor,
  draggedIds: Set<string>
): Neighbor | null {
  if (!draggedIds.has(line.taskId)) return line
  const index = taskIds.indexOf(line.taskId)
  const isStill = (id: string) => !draggedIds.has(id)
  const next = taskIds.slice(index).find(isStill)
  if (next) return { taskId: next, edge: "before" }
  const previous = taskIds.slice(0, index).findLast(isStill)
  return previous ? { taskId: previous, edge: "after" } : null
}

export function aimDrop({
  column: { statusId, taskIds },
  pointed,
  isOverHeader,
  draggedIds,
  hasOnlyOwnTasks,
}: Aim): TaskDrop | null {
  const line = findLine(taskIds, pointed, isOverHeader)
  if (!line) {
    return hasOnlyOwnTasks ? null : { statusId, neighbor: null, line }
  }
  const neighbor = findNeighbor(taskIds, line, draggedIds)
  return { statusId, neighbor, line }
}
