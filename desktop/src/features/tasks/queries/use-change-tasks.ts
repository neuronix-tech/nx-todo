import { useWriteTasks } from "@/features/tasks/queries/use-write-tasks"
import { changeTasks } from "@/features/tasks/services/change-tasks"
import type { PropertyChange } from "@/features/tasks/types/property-change"
import { previewChange } from "@/features/tasks/utils/preview-change"
import type { Task } from "@/types/bindings/tasks"

interface ChangeTasksVariables {
  tasks: Task[]
  change: PropertyChange
}

export function useChangeTasks() {
  return useWriteTasks<ChangeTasksVariables>({
    save: ({ tasks, change }) =>
      changeTasks(
        tasks.map(({ id }) => id),
        change
      ),
    preview: (current, { tasks, change }, finishedIds) =>
      previewChange(
        current,
        tasks.map(({ id }) => id),
        change,
        finishedIds
      ),
    targetStatusId: ({ change }) =>
      change.field === "statusId" ? change.value : null,
  })
}
