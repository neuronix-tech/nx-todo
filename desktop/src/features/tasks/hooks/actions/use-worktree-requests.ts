import { useEffect } from "react"
import { listen } from "@tauri-apps/api/event"

import { useDeleteWorktreesStore } from "@/features/tasks/store/delete-worktrees-store"

const WORKTREES_ASKED_EVENT = "worktrees-asked"

export function useWorktreeRequests() {
  useEffect(() => {
    const subscription = listen<string[]>(WORKTREES_ASKED_EVENT, (event) =>
      useDeleteWorktreesStore.getState().ask(event.payload)
    )
    return () => {
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [])
}
