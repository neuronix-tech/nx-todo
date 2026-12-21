import { useEffect, type RefObject } from "react"
import { useNavigate } from "react-router"

import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

export function useEscapeTo(
  page: RefObject<HTMLElement | null>,
  href: string | undefined
) {
  const navigate = useNavigate()

  useEffect(() => {
    let hadOverlay = false

    function readOverlay() {
      hadOverlay = hasOpenOverlay()
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || hadOverlay) return
      if (page.current?.closest("[inert]")) return
      if (isTypingTarget(event.target) && event.target instanceof HTMLElement) {
        event.target.blur()
      } else if (href && !event.defaultPrevented) {
        event.preventDefault()
        void navigate(href)
      }
    }

    window.addEventListener("keydown", readOverlay, { capture: true })
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", readOverlay, { capture: true })
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [page, href, navigate])
}
