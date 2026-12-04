import { useMutation, useQueryClient } from "@tanstack/react-query"

import { moveTask } from "@/features/tasks/services/move-task"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { reorderTasks } from "@/features/tasks/utils/reorder-tasks"
import type { Task } from "@/types/bindings/tasks"

import { errorToast } from "@/components/feedback/form-toast"

interface MoveTaskVariables {
  task: Task
  statusId: string
  nextTaskId: string | null
}

export function useMoveTask() {
  const queryClient = useQueryClient()
  const remember = useUndoStore((state) => state.remember)

  return useMutation({
    mutationFn: ({ task, statusId, nextTaskId }: MoveTaskVariables) =>
      moveTask(task.id, statusId, nextTaskId),
    onMutate: ({ task, statusId, nextTaskId }) => {
      void queryClient.cancelQueries({ queryKey: ["tasks"] })
      const tasks = queryClient.getQueryData<Task[]>(["tasks"]) ?? []
      const column = tasks.filter(
        (current) => current.statusId === task.statusId
      )
      const index = column.findIndex((current) => current.id === task.id)
      queryClient.setQueryData<Task[]>(
        ["tasks"],
        reorderTasks(tasks, task.id, statusId, nextTaskId)
      )
      return { previousNextId: column[index + 1]?.id ?? null }
    },
    onSuccess: (_, { task, statusId, nextTaskId }, { previousNextId }) => {
      if (task.statusId === statusId && nextTaskId === previousNextId) return
      remember({
        title: task.title,
        revert: () => moveTask(task.id, task.statusId, previousNextId),
      })
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  })
}
