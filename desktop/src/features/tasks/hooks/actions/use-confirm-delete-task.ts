import { useDeleteTaskStore } from "@/features/tasks/store/delete-task-store"
import type { Task } from "@/types/bindings/tasks"

export function useConfirmDeleteTask() {
  const ask = useDeleteTaskStore((state) => state.ask)

  return (tasks: Task[], beforeDelete?: () => void) =>
    ask({ tasks, beforeDelete })
}
