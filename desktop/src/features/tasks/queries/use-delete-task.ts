import { useMutation, useQueryClient } from "@tanstack/react-query"

import { deleteTask } from "@/features/tasks/services/delete-task"
import { restoreTask } from "@/features/tasks/services/restore-task"
import { offerUndo } from "@/features/tasks/utils/offer-undo"
import type { Task } from "@/types/bindings/tasks"

import { errorToast } from "@/components/feedback/form-toast"

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (task: Task) => deleteTask(task.id),
    onMutate: async (task) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] })
      queryClient.setQueryData<Task[]>(["tasks"], (tasks) =>
        tasks?.filter((current) => current.id !== task.id)
      )
    },
    onSuccess: (_, task) => {
      offerUndo("Task deleted.", {
        title: task.title,
        revert: () => restoreTask(task.id),
      })
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  })
}
