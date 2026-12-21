import { useEffect, useRef } from "react"

import { setClickableHeight } from "@/features/capture/services/set-clickable-height"

const MARGIN = 24
const EMPTY_TOASTS = "[data-slot='toast-portal']:not(:has([data-slot='toast']))"

function hasOpenLayer() {
  return [...document.body.children].some(
    (element) =>
      element instanceof HTMLDivElement &&
      element.id !== "root" &&
      !element.matches(EMPTY_TOASTS)
  )
}

export function useClickableHeight(isShown: boolean) {
  const card = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = card.current
    if (!element) return
    let height = 0
    const fit = () => {
      const next = hasOpenLayer()
        ? window.innerHeight
        : Math.ceil(element.offsetHeight) + MARGIN
      if (next === height) return
      height = next
      void setClickableHeight(next)
    }
    const size = new ResizeObserver(fit)
    const layers = new MutationObserver(fit)
    size.observe(element)
    layers.observe(document.body, { childList: true, subtree: true })
    return () => {
      size.disconnect()
      layers.disconnect()
    }
  }, [isShown])

  return card
}
