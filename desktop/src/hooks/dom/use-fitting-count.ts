import { useLayoutEffect, useRef, useState } from "react"

import { countFitting } from "@/lib/layout/count-fitting"

interface FittingCountOptions {
  contentKey: string
  gap: number
  moreWidth: number
}

export function useFittingCount<T extends HTMLElement>({
  contentKey,
  gap,
  moreWidth,
}: FittingCountOptions) {
  const ref = useRef<T>(null)
  const [count, setCount] = useState(Infinity)

  useLayoutEffect(() => {
    const container = ref.current
    if (!container) return
    const items = [
      ...container.querySelectorAll<HTMLElement>(":scope > [data-fit-item]"),
    ]
    const measure = () => {
      const widths = items.map((item) => item.offsetWidth)
      setCount(countFitting(widths, container.clientWidth, { gap, moreWidth }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const element of [container, ...items]) observer.observe(element)
    return () => observer.disconnect()
  }, [contentKey, gap, moreWidth])

  return { ref, count }
}
