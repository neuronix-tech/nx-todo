import { useWriteTasks } from "@/features/tasks/queries/use-write-tasks"
import { moveTasks } from "@/features/tasks/services/move-tasks"
import { reorderTasks } from "@/features/tasks/utils/reorder-tasks"
import type { Neighbor, Task } from "@/types/bindings/tasks"

interface MoveTasksVariables {
  tasks: Task[]
  statusId: string
  neighbor: Neighbor
}

export function useMoveTasks() {
  return useWriteTasks<MoveTasksVariables>({
    save: ({ tasks, statusId, neighbor }) =>
      moveTasks(
        tasks.map(({ id }) => id),
        statusId,
        neighbor
      ),
    preview: (current, { tasks, statusId, neighbor }, finishedIds) =>
      reorderTasks(
        current,
        tasks.map(({ id }) => id),
        { statusId, neighbor },
        finishedIds
      ),
    targetStatusId: ({ statusId }) => statusId,
  })
}
