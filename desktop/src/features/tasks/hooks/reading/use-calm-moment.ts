import { useEffect, useState } from "react"

import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

const LOOK_EVERY_MS = 50
const ACTION_PAUSE_MS = 300
const TYPING_PAUSE_MS = 1000

export function useCalmMoment(isWaiting: boolean): boolean {
  const [isCalm, setCalm] = useState(false)

  if (!isWaiting && isCalm) setCalm(false)

  useEffect(() => {
    if (!isWaiting) return
    let calmAt = Date.now() + ACTION_PAUSE_MS

    function waitMore({ target }: Event) {
      const pause = isTypingTarget(target) ? TYPING_PAUSE_MS : ACTION_PAUSE_MS
      calmAt = Date.now() + pause
    }

    function look() {
      const isBusy = hasOpenOverlay() || isTypingTarget(document.activeElement)
      setCalm(!isBusy && Date.now() >= calmAt)
    }

    const timer = setInterval(look, LOOK_EVERY_MS)
    window.addEventListener("keydown", waitMore, { capture: true })
    window.addEventListener("pointerdown", waitMore, { capture: true })
    return () => {
      clearInterval(timer)
      window.removeEventListener("keydown", waitMore, { capture: true })
      window.removeEventListener("pointerdown", waitMore, { capture: true })
    }
  }, [isWaiting])

  return isCalm && isWaiting
}
