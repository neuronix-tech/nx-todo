import { useEffect } from "react"
import { listen } from "@tauri-apps/api/event"

import { useDeleteWorktreesStore } from "@/features/tasks/store/delete-worktrees-store"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

const WORKTREES_ASKED_EVENT = "worktrees-asked"
const LONGEST_WAIT_MS = 3000

function isQuestionComing(): boolean {
  const { taskIds, alarmTaskIds, shownAt } = useDeleteWorktreesStore.getState()
  return shownAt === null && taskIds.some((id) => alarmTaskIds.includes(id))
}

export function useWorktreeRequests() {
  useEffect(() => {
    let waitsUntil = 0

    function ignoreEarlyKey(event: KeyboardEvent) {
      if (Date.now() >= waitsUntil || !isQuestionComing()) return
      if (isTypingTarget(event.target) || hasOpenOverlay()) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }

    const subscription = listen<string[]>(WORKTREES_ASKED_EVENT, (event) => {
      waitsUntil = Date.now() + LONGEST_WAIT_MS
      useDeleteWorktreesStore.getState().askFromAlarm(event.payload)
    })
    window.addEventListener("keydown", ignoreEarlyKey, { capture: true })
    return () => {
      window.removeEventListener("keydown", ignoreEarlyKey, { capture: true })
      void subscription.then((unsubscribe) => unsubscribe())
    }
  }, [])
}
