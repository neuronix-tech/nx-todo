import { useEffect, useRef } from "react"
import { useNavigate } from "react-router"

import { APP_PAGES } from "@/config/navigation/app-pages"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import {
  isTaskList,
  readOpenTaskId,
} from "@/features/navigation/utils/page-paths"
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
import { useTaskShortcuts } from "@/features/tasks/hooks/actions/use-task-shortcuts"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { readHighlightMove } from "@/features/tasks/utils/find-neighbor"
import { revertLast } from "@/features/tasks/utils/revert-last"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { TASK_TABS } from "@/features/views/constants/task-tabs"
import { useShowTab } from "@/features/views/hooks/use-show-tab"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useFilterMenuStore } from "@/features/views/store/filter-menu-store"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"
import { isTypingTarget } from "@/lib/keyboard/is-typing-target"

const ALWAYS_ALLOWED: ShortcutAction[] = ["search", "syncAll"]
const NOT_REPEATED: ShortcutAction[] = ["selectTask", "quickView", "openTask"]
const BROWSER_RELOAD = "Mod+R"
const CONTROL_KEYS = ["Enter", " "]

type Actions = Partial<Record<ShortcutAction, () => void>>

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

export function useAppShortcuts() {
  const defaults = useNewTaskDefaults()
  const custom = useShortcutStore((state) => state.custom)
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const { showNextLayout } = usePageView()
  const setFilterOpen = useFilterMenuStore((state) => state.setOpen)
  const navigate = useNavigate()
  const syncAll = useSyncAll()
  const toggleAll = useSidebarStore((state) => state.toggleAll)
  const { isOpen, setOpen, setShortcutsOpen } = useCommandPaletteStore()
  const showTab = useShowTab()
  const { readListActions, readTaskActions, moveHighlight } = useTaskShortcuts()
  const globalActions: Actions = {
    newTask: () => openCreate(defaults),
    search: () => setOpen(!isOpen),
    undo: () => void revertLast("undo"),
    redo: () => void revertLast("redo"),
    syncAll: () => void syncAll(),
    help: () => setShortcutsOpen(true),
    toggleSections: toggleAll,
    searchPage: focusPageSearch,
    goBack: () => void navigate(-1),
    goForward: () => void navigate(1),
    ...Object.fromEntries(
      APP_PAGES.map((page) => [page.shortcut, () => void navigate(page.path)])
    ),
  }

  function readActions(isListOpen: boolean): Actions {
    return {
      ...globalActions,
      ...(isListOpen && {
        nextLayout: showNextLayout,
        filter: () => setFilterOpen(true),
        ...Object.fromEntries(
          TASK_TABS.map(({ shortcut, value }) => [
            shortcut,
            () => showTab(value),
          ])
        ),
        ...readListActions(),
      }),
      ...readTaskActions(),
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented) return
    const { pathname } = window.location
    const isListOpen = isTaskList(pathname) && readOpenTaskId(pathname) === null
    const isTyping = isTypingTarget(event.target)
    const keys = eventKeys(event)
    const action = SHORTCUT_ACTION_IDS.find(
      (current) => shortcutKeys(custom, current) === keys
    )
    const isPressingControl =
      CONTROL_KEYS.includes(event.key) && isControl(event.target)
    const hasOverlay = hasOpenOverlay()
    const isFree = !isTyping && !isPressingControl && !hasOverlay
    const isAllowed =
      isFree ||
      (action !== undefined && ALWAYS_ALLOWED.includes(action)) ||
      (action && !hasOverlay && ALLOWED_WHILE_TYPING.includes(action))
    const run = action && isAllowed && readActions(isListOpen)[action]
    const move = isFree && isListOpen ? readHighlightMove(keys) : null
    const isHeld = event.repeat && action && NOT_REPEATED.includes(action)
    if (keys === BROWSER_RELOAD) event.preventDefault()
    if (run) {
      event.preventDefault()
      if (!isHeld) run()
    } else if (move) {
      event.preventDefault()
      moveHighlight(move.key, move.isSelecting)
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
