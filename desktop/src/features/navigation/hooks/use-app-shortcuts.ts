import { useEffect, useRef } from "react"
import { useLocation, useNavigate } from "react-router"

import { APP_PAGES } from "@/config/navigation/app-pages"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import { isTaskList } from "@/features/navigation/utils/page-paths"
import {
  SHORTCUT_ACTION_IDS,
  type ShortcutAction,
} from "@/features/shortcuts/constants/shortcut-actions"
import {
  shortcutKeys,
  useShortcutStore,
} from "@/features/shortcuts/store/shortcut-store"
import { eventKeys } from "@/features/shortcuts/utils/event-keys"
import { useSyncAll } from "@/features/integrations/hooks/use-sync-all"
import { useOpenedTask } from "@/features/tasks/hooks/use-opened-task"
import { useTaskShortcuts } from "@/features/tasks/hooks/use-task-shortcuts"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { isNavigationKey } from "@/features/tasks/utils/find-neighbor"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useFilterMenuStore } from "@/features/views/store/filter-menu-store"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

import { errorToast, successToast } from "@/components/feedback/form-toast"

const ALWAYS_ALLOWED: ShortcutAction[] = ["search", "syncAll"]
const BROWSER_RELOAD = "Mod+R"

const ALLOWED_WHILE_TYPING: ShortcutAction[] = [
  "searchPage",
  "toggleSections",
  ...APP_PAGES.map((page) => page.shortcut),
]

function focusPageSearch() {
  const fields = document.querySelectorAll<HTMLElement>("[data-page-search]")
  const field = [...fields].find((current) => !current.closest("[inert]"))
  field?.focus()
}

function isControl(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.closest("button, a") !== null
}

async function undoLast() {
  const entry = useUndoStore.getState().takeLast()
  if (!entry) return
  try {
    await entry.revert()
    successToast("The change was undone.", entry.title)
  } catch {
    errorToast("This change can't be undone anymore.", entry.title)
  }
}

export function useAppShortcuts() {
  const { pathname } = useLocation()
  const defaults = useNewTaskDefaults()
  const custom = useShortcutStore((state) => state.custom)
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const { showNextLayout } = usePageView()
  const setFilterOpen = useFilterMenuStore((state) => state.setOpen)
  const navigate = useNavigate()
  const syncAll = useSyncAll()
  const toggleAll = useSidebarStore((state) => state.toggleAll)
  const { isOpen, setOpen, setShortcutsOpen } = useCommandPaletteStore()
  const { actions: taskActions, moveFocus } = useTaskShortcuts()
  const isBoard = isTaskList(pathname)
  const isTaskOpen = useOpenedTask() !== null
  const canNavigate = isBoard && !isTaskOpen
  const actions: Partial<Record<ShortcutAction, () => void>> = {
    newTask: () => openCreate(defaults),
    search: () => setOpen(!isOpen),
    undo: () => void undoLast(),
    syncAll: () => void syncAll(),
    help: () => setShortcutsOpen(true),
    toggleSections: toggleAll,
    searchPage: focusPageSearch,
    goBack: () => void navigate(-1),
    goForward: () => void navigate(1),
    ...Object.fromEntries(
      APP_PAGES.map((page) => [page.shortcut, () => void navigate(page.path)])
    ),
    ...(canNavigate && {
      nextLayout: showNextLayout,
      filter: () => setFilterOpen(true),
    }),
    ...((isBoard || isTaskOpen) && taskActions),
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented) return
    const isTyping = isTypingTarget(event.target)
    const keys = eventKeys(event)
    const action = SHORTCUT_ACTION_IDS.find(
      (current) => shortcutKeys(custom, current) === keys
    )
    const isPressingControl = event.key === "Enter" && isControl(event.target)
    const hasOverlay = hasOpenOverlay()
    const isFree = !isTyping && !isPressingControl && !hasOverlay
    const isAllowed =
      isFree ||
      (action !== undefined && ALWAYS_ALLOWED.includes(action)) ||
      (action && !hasOverlay && ALLOWED_WHILE_TYPING.includes(action))
    const run = action && isAllowed && actions[action]
    if (keys === BROWSER_RELOAD) event.preventDefault()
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
