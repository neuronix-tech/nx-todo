import { useEffect } from "react"

import { stackHeight } from "@/features/messages/utils/stack-height"
import { setClickableHeight } from "@/features/panels/services/set-clickable-height"

export function useStackHeight() {
  useEffect(() => {
    let height = 0
    const fit = () => {
      const next = Math.ceil(stackHeight())
      if (next === height) return
      height = next
      void setClickableHeight(next)
    }
    const changes = new MutationObserver(fit)
    changes.observe(document.body, {
      attributes: true,
      childList: true,
      subtree: true,
    })
    window.addEventListener("transitionend", fit)
    return () => {
      changes.disconnect()
      window.removeEventListener("transitionend", fit)
    }
  }, [])
}
