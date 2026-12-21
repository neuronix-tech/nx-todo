import { useEffect } from "react"

import { closeCapture } from "@/features/capture/services/close-capture"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"

export function useCloseOnEscape() {
  useEffect(() => {
    let hadOverlay = false

    function readOverlay() {
      hadOverlay = hasOpenOverlay()
    }

    function handleKeyDown({ key, isComposing }: KeyboardEvent) {
      if (key === "Escape" && !hadOverlay && !isComposing) void closeCapture()
    }

    window.addEventListener("keydown", readOverlay, { capture: true })
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", readOverlay, { capture: true })
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [])
}
