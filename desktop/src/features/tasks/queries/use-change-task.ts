import { useMutation, useQueryClient } from "@tanstack/react-query"

import { changeTask } from "@/features/tasks/services/change-task"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { applyTaskChange } from "@/features/tasks/utils/apply-task-change"
import { invertTaskChange } from "@/features/tasks/utils/invert-task-change"
import type { PropertyChange } from "@/features/tasks/types/property-change"
import type { Task } from "@/types/bindings/tasks"

import { errorToast } from "@/components/feedback/form-toast"

interface ChangeTaskVariables {
  task: Task
  change: PropertyChange
}

export function useChangeTask() {
  const queryClient = useQueryClient()
  const remember = useUndoStore((state) => state.remember)

  return useMutation({
    mutationFn: ({ task, change }: ChangeTaskVariables) =>
      changeTask(task.id, change),
    onMutate: async ({ task, change }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] })
      queryClient.setQueryData<Task[]>(["tasks"], (tasks) =>
        tasks?.map((current) =>
          current.id === task.id ? applyTaskChange(current, change) : current
        )
      )
    },
    onSuccess: (_, { task, change }) =>
      remember({
        title: task.title,
        revert: () => changeTask(task.id, invertTaskChange(task, change)),
      }),
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  })
}
