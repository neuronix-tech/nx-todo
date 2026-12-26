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
import { usePageView } from "@/features/views/hooks/use-page-view"
import { firstStatus } from "@/features/workflow/utils/first-status"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { errorToast } from "@/components/feedback/form-toast"

export function usePlaceTasks() {
  const queryClient = useQueryClient()
  const { mutate: change } = useChangeTasks()
  const { mutate: move } = useMoveTasks()
  const { layout } = usePageView()

  function readStatuses(): Status[] {
    return queryClient.getQueryData<Status[]>(["statuses"]) ?? []
  }

  function moveToCategory(tasks: Task[], suggestion: SuggestedChange) {
    const status = firstStatus(readStatuses(), SUGGESTED_CATEGORY[suggestion])
    const moving = tasks.filter(({ statusId }) => statusId !== status?.id)
    if (!status || moving.length === 0) return
    change({ tasks: moving, change: { field: "statusId", value: status.id } })
  }

  function readShownOrder(tasks: Task[], all: Task[]): string[] {
    const statusId = tasks[0]?.statusId
    const own = all.filter((task) => task.statusId === statusId)
    const ownIds = new Set(own.map(({ id }) => id))
    const shown = useTaskFocusStore
      .getState()
      .columns.flat()
      .filter((id) => ownIds.has(id))
    const isShown = tasks.every(({ id }) => shown.includes(id))
    return isShown ? shown : own.map(({ id }) => id)
  }

  function moveInOrder(tasks: Task[], direction: OrderMove) {
    const [first] = tasks
    if (!first) return
    if (tasks.some(({ statusId }) => statusId !== first.statusId)) {
      errorToast("Select tasks with the same status to change their order.")
      return
    }
    const isOneStep = direction === "up" || direction === "down"
    if (isOneStep && layout === "calendar") {
      errorToast(
        "Tasks move one place in the board, the list and the table. Change the layout with ⇧V."
      )
      return
    }
    const all = queryClient.getQueryData<Task[]>(["tasks"]) ?? []
    const neighbor = placeInOrder(
      isOneStep ? readShownOrder(tasks, all) : all.map(({ id }) => id),
      tasks.map(({ id }) => id),
      direction
    )
    if (neighbor) move({ tasks, statusId: first.statusId, neighbor })
  }

  return { moveToCategory, moveInOrder }
}
