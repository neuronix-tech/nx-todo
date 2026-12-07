import { useDeleteTaskStore } from "@/features/tasks/store/delete-task-store"
import type { Task } from "@/types/bindings/tasks"

export function useConfirmDeleteTask() {
  const ask = useDeleteTaskStore((state) => state.ask)

  return (task: Task, beforeDelete?: () => void) => ask({ task, beforeDelete })
}
