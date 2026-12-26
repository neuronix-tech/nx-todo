import { useEffect, useRef } from "react"
import { useVirtualizer } from "@tanstack/react-virtual"

import { BAR_SPACE } from "@/features/tasks/constants/row-sizes"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"

const ROWS_OUTSIDE = 8

interface TaskWindow {
  scroller: HTMLElement | null
  count: number
  rowSize: number
  gap?: number
  offset?: number
  covered?: number
  findRow: (taskId: string) => number
}

export function useTaskWindow({
  scroller,
  count,
  rowSize,
  gap = 0,
  offset = 0,
  covered = 0,
  findRow,
}: TaskWindow) {
  const virtualizer = useVirtualizer({
    count,
    gap,
    scrollMargin: offset,
    scrollPaddingStart: covered,
    scrollPaddingEnd: BAR_SPACE,
    overscan: ROWS_OUTSIDE,
    getScrollElement: () => scroller,
    estimateSize: () => rowSize,
  })
  const rows = virtualizer.getVirtualItems()
  const first = rows[0]
  const last = rows.at(-1)

  const latest = useRef({ findRow, virtualizer })
  useEffect(() => {
    latest.current = { findRow, virtualizer }
    const { awaitedTaskId, focusedTaskId, stopAwaiting } =
      useTaskFocusStore.getState()
    if (!scroller || !awaitedTaskId || awaitedTaskId !== focusedTaskId) return
    const index = findRow(awaitedTaskId)
    if (index === -1) return
    stopAwaiting()
    scroller.scrollIntoView({ block: "nearest", inline: "nearest" })
    virtualizer.scrollToIndex(index)
  })

  useEffect(
    () =>
      useTaskFocusStore.subscribe((state, previous) => {
        const { focusedTaskId, isFromKeyboard, staysInPlace } = state
        if (!isFromKeyboard || staysInPlace || focusedTaskId === null) return
        const isSameTask = focusedTaskId === previous.focusedTaskId
        if (isSameTask && !previous.staysInPlace) return
        const index = latest.current.findRow(focusedTaskId)
        if (index === -1) return
        scroller?.scrollIntoView({ block: "nearest", inline: "nearest" })
        latest.current.virtualizer.scrollToIndex(index)
      }),
    [scroller]
  )

  return {
    rows,
    measure: virtualizer.measureElement,
    before: first ? first.start - offset : 0,
    after: last ? virtualizer.getTotalSize() - (last.end - offset) : 0,
  }
}
