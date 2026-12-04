import { useEffect, type RefObject } from "react"

import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 }

export function useArrowFocus(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const move = MOVES[event.key]
      const links = [...(list.current?.querySelectorAll("a") ?? [])]
      if (!move || event.metaKey || links.length === 0) return
      if (isTypingTarget(event.target) || hasOpenOverlay()) return
      event.preventDefault()
      const current = links.findIndex((link) => link === document.activeElement)
      const next = current === -1 ? 0 : current + move
      links[Math.min(Math.max(next, 0), links.length - 1)]?.focus()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [list])
}
