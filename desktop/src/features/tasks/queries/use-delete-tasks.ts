import { useMutation, useQueryClient } from "@tanstack/react-query"

import { deleteTasks } from "@/features/tasks/services/delete-tasks"
import { restoreTasks } from "@/features/tasks/services/restore-tasks"
import { usePlaceMarkStore } from "@/features/tasks/store/place-mark-store"
import { deleteAgain } from "@/features/tasks/utils/delete-again"
import { describeTasks } from "@/features/tasks/utils/describe-tasks"
import { markRestoredTasks } from "@/features/tasks/utils/mark-restored-tasks"
import { offerUndo } from "@/features/tasks/utils/offer-undo"
import { pairedEntry } from "@/features/tasks/utils/paired-entry"
import type { Task } from "@/types/bindings/tasks"

import { errorToast } from "@/components/feedback/form-toast"

function idsOf(tasks: Task[]): string[] {
  return tasks.map(({ id }) => id)
}

export function useDeleteTasks() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (tasks: Task[]) => deleteTasks(idsOf(tasks)),
    onMutate: (deleted) => {
      usePlaceMarkStore.getState().takeTurn()
      void queryClient.cancelQueries({ queryKey: ["tasks"] })
      const ids = new Set(idsOf(deleted))
      queryClient.setQueryData<Task[]>(["tasks"], (tasks) =>
        tasks?.filter(({ id }) => !ids.has(id))
      )
    },
    onSuccess: (_, deleted) => {
      const ids = idsOf(deleted)
      offerUndo(
        deleted.length === 1 ? "Task deleted." : "Tasks deleted.",
        pairedEntry(
          describeTasks(deleted),
          async () => {
            const turn = usePlaceMarkStore.getState().takeTurn()
            await restoreTasks(ids)
            void markRestoredTasks(queryClient, turn, ids)
          },
          () => deleteAgain(ids)
        )
      )
    },
    onError: (error) => errorToast(error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  })
}
