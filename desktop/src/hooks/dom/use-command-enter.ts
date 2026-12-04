import { useEffect } from "react"

import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"

export function useCommandEnter(run: () => void) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Enter" || !event.metaKey || event.repeat) return
      if (hasOpenOverlay()) return
      event.preventDefault()
      run()
    }

    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [run])
}
