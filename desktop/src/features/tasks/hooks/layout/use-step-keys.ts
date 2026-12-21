import { useEffect, useRef } from "react"

import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

interface Steps {
  openPrevious?: () => void
  openNext?: () => void
}

export function useStepKeys({ openPrevious, openNext }: Steps) {
  const latest = useRef<Record<string, (() => void) | undefined>>({})
  useEffect(() => {
    latest.current = { ArrowUp: openPrevious, ArrowDown: openNext }
  })

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const open = event.metaKey && latest.current[event.key]
      if (!open || isTypingTarget(event.target) || hasOpenOverlay()) return
      event.preventDefault()
      open()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])
}
