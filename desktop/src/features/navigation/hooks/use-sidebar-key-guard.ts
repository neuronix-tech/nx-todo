import { useEffect } from "react"

import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

const SIDEBAR_KEY = "["

export function useSidebarKeyGuard() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== SIDEBAR_KEY || isTypingTarget(event.target)) return
      if (event.repeat || hasOpenOverlay()) event.stopImmediatePropagation()
    }

    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [])
}
