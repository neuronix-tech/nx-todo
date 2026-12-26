import { notifyManager, type QueryClient } from "@tanstack/react-query"

import { usePlaceMarkStore } from "@/features/tasks/store/place-mark-store"
import { waitForTaskWrites } from "@/features/tasks/utils/wait-for-task-writes"

export async function markRestoredTasks(
  queryClient: QueryClient,
  turn: number,
  taskIds: string[]
) {
  await waitForTaskWrites(queryClient)
  await queryClient.invalidateQueries({ queryKey: ["tasks"] })
  notifyManager.schedule(() => {
    const latest = usePlaceMarkStore.getState()
    if (latest.turn === turn) latest.mark(taskIds)
  })
}
