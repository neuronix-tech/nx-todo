import { useEffect, useRef } from "react"
import { useLocation } from "react-router"

import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import { useTaskShortcuts } from "@/features/tasks/hooks/use-task-shortcuts"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { useViewStore } from "@/features/views/store/view-store"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

import { successToast } from "@/components/feedback/form-toast"

async function undoLast() {
  const entry = useUndoStore.getState().takeLast()
  if (!entry) return
  await entry.revert()
  successToast("Change undone.", entry.title)
}

export function useAppShortcuts() {
  const { pathname } = useLocation()
  const defaults = useNewTaskDefaults()
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const { layout, setLayout } = useViewStore()
  const { isOpen, setOpen, setShortcutsOpen } = useCommandPaletteStore()
  const { handleTaskKey } = useTaskShortcuts()

  function handleCommandKey(event: KeyboardEvent): boolean {
    const key = event.key.toLowerCase()
    if (!event.metaKey) return false
    if (key === "k" || key === "f") {
      setOpen(!isOpen)
      return true
    }
    if (key === "z" && !event.shiftKey && !isTypingTarget(event.target)) {
      void undoLast()
      return true
    }
    return false
  }

  function handlePlainKey(event: KeyboardEvent): boolean {
    if (event.metaKey || event.ctrlKey || event.altKey) return false
    if (event.key === "c") {
      openCreate(defaults)
      return true
    }
    if (event.key === "?") {
      setShortcutsOpen(true)
      return true
    }
    if (event.key === "v" && pathname === "/") {
      setLayout(layout === "board" ? "list" : "board")
      return true
    }
    return false
  }

  function handleKeyDown(event: KeyboardEvent) {
    const isHandled =
      handleCommandKey(event) ||
      (!isTypingTarget(event.target) &&
        !hasOpenOverlay() &&
        (handlePlainKey(event) || (pathname === "/" && handleTaskKey(event))))
    const isBackNavigation =
      event.key === "Backspace" && !isTypingTarget(event.target)
    if (isHandled || isBackNavigation) event.preventDefault()
  }

  const latest = useRef(handleKeyDown)
  useEffect(() => {
    latest.current = handleKeyDown
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => latest.current(event)
    window.addEventListener("keydown", listener)
    return () => window.removeEventListener("keydown", listener)
  }, [])
}
