import { notifyManager, type QueryClient } from "@tanstack/react-query"

import { usePlaceMarkStore } from "@/features/tasks/store/place-mark-store"

export async function markRestoredTasks(
  queryClient: QueryClient,
  taskIds: string[]
) {
  await queryClient.invalidateQueries({ queryKey: ["tasks"] })
  notifyManager.schedule(() => usePlaceMarkStore.getState().mark(taskIds))
}
