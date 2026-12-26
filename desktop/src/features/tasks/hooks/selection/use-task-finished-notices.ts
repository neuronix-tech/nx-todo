import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { listen } from "@tauri-apps/api/event"

import { changeEntry } from "@/features/tasks/utils/change-entry"
import { offerUndo } from "@/features/tasks/utils/offer-undo"
import type { FinishedTask } from "@/types/bindings/tasks"

const TASK_FINISHED_EVENT = "task-finished"

export function useTaskFinishedNotices() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const subscription = listen<FinishedTask>(
      TASK_FINISHED_EVENT,
      ({ payload: { title, status, record } }) =>
        offerUndo(
          `Merged and its worktree deleted. Moved to ${status}.`,
          changeEntry(queryClient, title, record)
        )
    )
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [queryClient])
}
