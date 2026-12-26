import { useEffect } from "react"

import { readOpenTaskId } from "@/features/navigation/utils/page-paths"
import { useQuickViewStore } from "@/features/tasks/store/quick-view-store"
import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { readTaskId } from "@/features/tasks/utils/read-task-id"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"

function isInQuickView(): boolean {
  const { focusedTaskId } = useTaskFocusStore.getState()
  return focusedTaskId !== null && useQuickViewStore.getState().isOpen
}

function isHighlightInUse(): boolean {
  return (
    isInQuickView() ||
    readOpenTaskId(window.location.pathname) !== null ||
    hasOpenOverlay()
  )
}

function clearHighlight() {
  const { focusedTaskId, focusedGroupId, focusTask } =
    useTaskFocusStore.getState()
  if (focusedTaskId === null && focusedGroupId === null) return
  if (!isHighlightInUse()) focusTask(null)
}

function followPointer({ target }: PointerEvent) {
  if (useTaskDragStore.getState().draggedIds.size > 0) return
  const taskId = readTaskId(target)
  if (taskId === null) {
    clearHighlight()
    return
  }
  const { focusedTaskId, isFromKeyboard, focusTask } =
    useTaskFocusStore.getState()
  if (taskId !== focusedTaskId || isFromKeyboard) focusTask(taskId)
}

function leaveWindow() {
  if (!useTaskFocusStore.getState().isFromKeyboard) clearHighlight()
}

export function usePointerHighlight() {
  useEffect(() => {
    const page = document.documentElement
    window.addEventListener("pointermove", followPointer)
    page.addEventListener("pointerleave", leaveWindow)
    return () => {
      window.removeEventListener("pointermove", followPointer)
      page.removeEventListener("pointerleave", leaveWindow)
    }
  }, [])
}
