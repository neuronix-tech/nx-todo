import { useEffect } from "react"

import { useQuickViewStore } from "@/features/tasks/store/quick-view-store"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"
import { readOpenTaskId } from "@/features/navigation/utils/page-paths"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

export function useClearOnEscape() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return
      if (isTypingTarget(event.target) || hasOpenOverlay()) return
      if (readOpenTaskId(window.location.pathname) !== null) return
      const quickView = useQuickViewStore.getState()
      const selection = useTaskSelectionStore.getState()
      if (quickView.isOpen) quickView.close()
      else if (selection.selectedIds.size > 0) selection.clear()
      else return
      event.preventDefault()
    }

    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [])
}
