import { useLayoutEffect, useRef } from "react"

const WHOLE_WIDTH_RATIO = 0.6

export function useQuickViewSide(taskId: string | null) {
  const viewRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const task = document.querySelector(`[data-task-id="${taskId ?? ""}"]`)
    if (!task || !viewRef.current) return
    const { left, width } = task.getBoundingClientRect()
    const isRow = width > window.innerWidth * WHOLE_WIDTH_RATIO
    const isOnRight = left + width / 2 > window.innerWidth / 2
    viewRef.current.dataset.side = !isRow && isOnRight ? "left" : "right"
  }, [taskId])

  return viewRef
}
