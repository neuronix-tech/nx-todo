import type { QueryClient } from "@tanstack/react-query"

import { WRITE_TASKS_KEY } from "@/features/tasks/constants/write-tasks"

export function waitForTaskWrites(queryClient: QueryClient): Promise<void> {
  const isWriting = () =>
    queryClient.isMutating({ mutationKey: WRITE_TASKS_KEY }) > 0

  return new Promise((resolve) => {
    if (!isWriting()) {
      resolve()
      return
    }
    const unsubscribe = queryClient.getMutationCache().subscribe(() => {
      if (isWriting()) return
      unsubscribe()
      resolve()
    })
  })
}
