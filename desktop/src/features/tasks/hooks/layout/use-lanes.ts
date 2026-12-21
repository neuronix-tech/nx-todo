import { useEffect, useState } from "react"

import { CARD_GAP, CARD_MIN_WIDTH } from "@/features/tasks/constants/row-sizes"

export function useLanes(element: HTMLElement | null, isGrid: boolean): number {
  const [lanes, setLanes] = useState(1)

  useEffect(() => {
    if (!element || !isGrid) return
    const observer = new ResizeObserver(() => {
      const fitting = Math.floor(
        (element.clientWidth + CARD_GAP) / (CARD_MIN_WIDTH + CARD_GAP)
      )
      setLanes(Math.max(1, fitting))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [element, isGrid])

  return isGrid ? lanes : 1
}
