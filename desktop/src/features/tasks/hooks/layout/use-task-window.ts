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
  const awaitedId = useRef<string | null>(null)
  useEffect(() => {
    latest.current = { findRow, virtualizer }
    if (awaitedId.current === null) return
    const index = findRow(awaitedId.current)
    if (index === -1) return
    awaitedId.current = null
    scroller?.scrollIntoView({ block: "nearest", inline: "nearest" })
    virtualizer.scrollToIndex(index)
  })

  useEffect(
    () =>
      useTaskFocusStore.subscribe((state, previous) => {
        const { focusedTaskId, isFromKeyboard } = state
        if (focusedTaskId === previous.focusedTaskId) return
        awaitedId.current = null
        if (!isFromKeyboard || focusedTaskId === null) return
        const index = latest.current.findRow(focusedTaskId)
        if (index === -1) {
          awaitedId.current = focusedTaskId
          return
        }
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
