import { useQueryClient } from "@tanstack/react-query"

import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { useMoveTasks } from "@/features/tasks/queries/use-move-tasks"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import {
  placeInOrder,
  type OrderMove,
} from "@/features/tasks/utils/place-in-order"
import {
  SUGGESTED_CATEGORY,
  type SuggestedChange,
} from "@/features/tasks/utils/suggest-change"
import { useCanOrder } from "@/features/views/hooks/use-can-order"
import { firstStatus } from "@/features/workflow/utils/first-status"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { errorToast } from "@/components/feedback/form-toast"

export function usePlaceTasks() {
  const queryClient = useQueryClient()
  const { mutate: change } = useChangeTasks()
  const { mutate: move } = useMoveTasks()
  const canOrder = useCanOrder()

  function readStatuses(): Status[] {
    return queryClient.getQueryData<Status[]>(["statuses"]) ?? []
  }

  function moveToCategory(tasks: Task[], suggestion: SuggestedChange) {
    const status = firstStatus(readStatuses(), SUGGESTED_CATEGORY[suggestion])
    const moving = tasks.filter(({ statusId }) => statusId !== status?.id)
    if (!status || moving.length === 0) return
    change({ tasks: moving, change: { field: "statusId", value: status.id } })
  }

  function moveInOrder(tasks: Task[], direction: OrderMove) {
    const [first] = tasks
    if (!first) return
    const status = readStatuses().find(({ id }) => id === first.statusId)
    if (tasks.some(({ statusId }) => statusId !== first.statusId)) {
      errorToast("Select tasks with the same status to change their order.")
      return
    }
    if (isFinished(status)) {
      errorToast("Finished tasks stay ordered by when you finished them.")
      return
    }
    if (!canOrder) {
      errorToast("Change the order to Manual to move tasks.")
      return
    }
    const all = queryClient.getQueryData<Task[]>(["tasks"]) ?? []
    const statusOf = new Map(all.map(({ id, statusId }) => [id, statusId]))
    const column = useTaskFocusStore
      .getState()
      .columns.flat()
      .filter((id) => statusOf.get(id) === first.statusId)
    const place = placeInOrder(
      column,
      tasks.map(({ id }) => id),
      direction
    )
    if (place) move({ tasks, statusId: first.statusId, ...place })
  }

  return { moveToCategory, moveInOrder }
}
