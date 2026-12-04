import { useEffect, useRef } from "react"

import type { useTaskPage } from "@/features/tasks/hooks/use-task-page"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

type TaskPageState = ReturnType<typeof useTaskPage>

export function useTaskPageKeys(page: TaskPageState) {
  const latest = useRef(page)
  useEffect(() => {
    latest.current = page
  })

  useEffect(() => {
    let hadOverlay = false

    function readOverlay() {
      hadOverlay = hasOpenOverlay()
    }

    function handleKeyDown(event: KeyboardEvent) {
      const { task, closeTask, openPrevious, openNext } = latest.current
      if (!task || hadOverlay) return
      const isTyping = isTypingTarget(event.target)
      if (event.key === "Escape") {
        event.preventDefault()
        if (isTyping && event.target instanceof HTMLElement) {
          event.target.blur()
        } else {
          closeTask()
        }
      } else if (event.metaKey && !isTyping) {
        const open = { ArrowUp: openPrevious, ArrowDown: openNext }[event.key]
        if (!open) return
        event.preventDefault()
        open()
      }
    }

    window.addEventListener("keydown", readOverlay, { capture: true })
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", readOverlay, { capture: true })
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [])
}
