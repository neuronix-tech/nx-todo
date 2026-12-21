import type { TaskDrop } from "@/features/tasks/types/task-drop"

interface DropColumn {
  statusId: string
  taskIds: string[]
  canOrder: boolean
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
): TaskDrop["line"] {
  if (pointed) {
    return {
      taskId: pointed.taskId,
      edge: pointed.isAfter ? "after" : "before",
    }
  }
  const taskId = isOverHeader ? taskIds[0] : taskIds.at(-1)
  return taskId ? { taskId, edge: isOverHeader ? "before" : "after" } : null
}

export function aimDrop({
  column: { statusId, taskIds, canOrder },
  pointed,
  isOverHeader,
  draggedIds,
  hasOnlyOwnTasks,
}: Aim): TaskDrop | null {
  if (!canOrder) {
    return hasOnlyOwnTasks
      ? null
      : { statusId, nextTaskId: null, canOrder, line: null }
  }
  const line = findLine(taskIds, pointed, isOverHeader)
  if (!line) return { statusId, nextTaskId: null, canOrder, line }
  const start = taskIds.indexOf(line.taskId) + (line.edge === "after" ? 1 : 0)
  const nextTaskId =
    taskIds.slice(start).find((id) => !draggedIds.has(id)) ?? null
  return { statusId, nextTaskId, canOrder, line }
}
