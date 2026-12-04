import { useMutation, useQueryClient } from "@tanstack/react-query"

import { deleteTask } from "@/features/tasks/services/delete-task"
import { restoreTask } from "@/features/tasks/services/restore-task"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import type { Task } from "@/types/bindings/tasks"

import { errorToast, successToast } from "@/components/feedback/form-toast"

export function useDeleteTask() {
  const queryClient = useQueryClient()
  const remember = useUndoStore((state) => state.remember)

  return useMutation({
    mutationFn: (task: Task) => deleteTask(task.id),
    onMutate: async (task) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] })
      queryClient.setQueryData<Task[]>(["tasks"], (tasks) =>
        tasks?.filter((current) => current.id !== task.id)
      )
    },
    onSuccess: (_, task) => {
      const revert = () => restoreTask(task.id)
      remember({ title: task.title, revert })
      successToast("Task deleted.", task.title, {
        label: "Undo",
        onClick: () => void revert(),
      })
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  })
}
