import { useMutation, useQueryClient } from "@tanstack/react-query"

import { WRITE_TASKS_KEY } from "@/features/tasks/constants/write-tasks"
import { useDeleteWorktreesStore } from "@/features/tasks/store/delete-worktrees-store"
import { usePlaceMarkStore } from "@/features/tasks/store/place-mark-store"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { changeEntry } from "@/features/tasks/utils/change-entry"
import { describeTasks } from "@/features/tasks/utils/describe-tasks"
import { newlyDoneIds } from "@/features/tasks/utils/newly-done-ids"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import type { ChangeRecord, Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { errorToast } from "@/components/feedback/form-toast"

interface TaskWrite<Variables> {
  save: (variables: Variables) => Promise<ChangeRecord>
  preview: (
    tasks: Task[],
    variables: Variables,
    finishedIds: Set<string>
  ) => Task[]
  targetStatusId: (variables: Variables) => string | null
}

export function useWriteTasks<Variables extends { tasks: Task[] }>({
  save,
  preview,
  targetStatusId,
}: TaskWrite<Variables>) {
  const queryClient = useQueryClient()
  const { remember, forget } = useUndoStore.getState()

  return useMutation({
    mutationKey: WRITE_TASKS_KEY,
    mutationFn: async (variables: Variables) => {
      const saving = save(variables)
      const entry = changeEntry(
        queryClient,
        describeTasks(variables.tasks),
        saving
      )
      remember(entry)
      try {
        const record = await saving
        if (record.previous.length === 0) forget(entry)
        return record
      } catch (error) {
        forget(entry)
        throw error
      }
    },
    onMutate: (variables) => {
      void queryClient.cancelQueries({ queryKey: ["tasks"] })
      const statuses = queryClient.getQueryData<Status[]>(["statuses"]) ?? []
      queryClient.setQueryData<Task[]>(
        ["tasks"],
        (tasks) =>
          tasks && preview(tasks, variables, finishedStatusIds(statuses))
      )
      usePlaceMarkStore.getState().mark(variables.tasks.map(({ id }) => id))
    },
    onSuccess: (record, variables) => {
      const statuses = queryClient.getQueryData<Status[]>(["statuses"]) ?? []
      const ids = newlyDoneIds(record, targetStatusId(variables), statuses)
      if (ids.length > 0) useDeleteWorktreesStore.getState().ask(ids)
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: WRITE_TASKS_KEY }) > 1) return
      return queryClient.invalidateQueries({ queryKey: ["tasks"] })
    },
  })
}
