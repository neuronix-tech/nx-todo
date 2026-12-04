import { useEffect, useRef } from "react"
import { useLocation } from "react-router"

import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import {
  SHORTCUT_ACTION_IDS,
  type ShortcutAction,
} from "@/features/shortcuts/constants/shortcut-actions"
import {
  shortcutKeys,
  useShortcutStore,
} from "@/features/shortcuts/store/shortcut-store"
import { eventKeys } from "@/features/shortcuts/utils/event-keys"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useTaskShortcuts } from "@/features/tasks/hooks/use-task-shortcuts"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { isNavigationKey } from "@/features/tasks/utils/find-neighbor"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { useViewStore } from "@/features/views/store/view-store"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

import { errorToast, successToast } from "@/components/feedback/form-toast"

function isControl(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.closest("button, a") !== null
}

async function undoLast() {
  const entry = useUndoStore.getState().takeLast()
  if (!entry) return
  try {
    await entry.revert()
    successToast("Change undone.", entry.title)
  } catch {
    errorToast("That change can no longer be undone.", entry.title)
  }
}

export function useAppShortcuts() {
  const { pathname } = useLocation()
  const defaults = useNewTaskDefaults()
  const custom = useShortcutStore((state) => state.custom)
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const showNextLayout = useViewStore((state) => state.showNextLayout)
  const { isOpen, setOpen, setShortcutsOpen } = useCommandPaletteStore()
  const { actions: taskActions, moveFocus } = useTaskShortcuts()
  const openTaskId = useTaskDialogStore((state) => state.openTaskId)
  const isBoard = pathname === "/"
  const isTaskOpen = useTask(openTaskId) !== null
  const canNavigate = isBoard && !isTaskOpen
  const actions: Partial<Record<ShortcutAction, () => void>> = {
    newTask: () => openCreate(defaults),
    search: () => setOpen(!isOpen),
    undo: () => void undoLast(),
    help: () => setShortcutsOpen(true),
    ...(canNavigate && { nextLayout: showNextLayout }),
    ...((isBoard || isTaskOpen) && taskActions),
  }

  function handleKeyDown(event: KeyboardEvent) {
    const isTyping = isTypingTarget(event.target)
    const keys = eventKeys(event)
    const action = SHORTCUT_ACTION_IDS.find(
      (current) => shortcutKeys(custom, current) === keys
    )
    const isPressingControl = event.key === "Enter" && isControl(event.target)
    const isFree = !isTyping && !isPressingControl && !hasOpenOverlay()
    const run = action && (isFree || action === "search") && actions[action]
    if (run) {
      event.preventDefault()
      run()
    } else if (isFree && canNavigate && isNavigationKey(event.key)) {
      event.preventDefault()
      moveFocus(event.key)
    } else if (event.key === "Backspace" && !isTyping) {
      event.preventDefault()
    }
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
