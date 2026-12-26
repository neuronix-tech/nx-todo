import { useWriteTasks } from "@/features/tasks/queries/use-write-tasks"
import { moveTasks } from "@/features/tasks/services/move-tasks"
import { reorderTasks } from "@/features/tasks/utils/reorder-tasks"
import type { Task } from "@/types/bindings/tasks"

interface MoveTasksVariables {
  tasks: Task[]
  statusId: string
  nextTaskId: string | null
}

export function useMoveTasks() {
  return useWriteTasks<MoveTasksVariables>({
    save: ({ tasks, statusId, nextTaskId }) =>
      moveTasks(
        tasks.map(({ id }) => id),
        statusId,
        nextTaskId
      ),
    preview: (current, { tasks, statusId, nextTaskId }, finishedIds) =>
      reorderTasks(
        current,
        tasks.map(({ id }) => id),
        { statusId, nextTaskId },
        finishedIds
      ),
    targetStatusId: ({ statusId }) => statusId,
  })
}
