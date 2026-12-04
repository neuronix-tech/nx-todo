import { useNavigate } from "react-router"

import { APP_PAGES } from "@/config/navigation/app-pages"
import { syncNow } from "@/features/integrations/services/sync-now"
import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { LAYOUTS } from "@/features/views/constants/layouts"
import { useFilterMenuStore } from "@/features/views/store/filter-menu-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { isDarkTheme, useThemeStore } from "@/store/theme/theme-store"

import { DueLevelIcon } from "@/features/tasks/components/badges/due-level-icon"
import {
  IconBolt,
  IconFilter,
  IconKeyboard,
  IconPlus,
  IconRefresh,
  IconSunMoon,
} from "@tabler/icons-react"

export function useGlobalTransactions(): GlobalTransaction[] {
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const setShortcutsOpen = useCommandPaletteStore(
    (state) => state.setShortcutsOpen
  )
  const setFilterOpen = useFilterMenuStore((state) => state.setOpen)
  const defaults = useNewTaskDefaults()
  const { path } = useTaskListPage()
  const { change, showOnly } = usePageView()
  const { theme, setTheme } = useThemeStore()
  const { mutate: sync } = useDesktopMutation(syncNow)
  const navigate = useNavigate()

  function runOnList(action: () => void) {
    void navigate(path)
    action()
  }

  return [
    {
      code: "TA01",
      title: "New task",
      area: "Tasks",
      icon: <IconPlus />,
      shortcut: "newTask",
      run: () => openCreate(defaults),
    },
    ...APP_PAGES.map((page) => ({
      code: page.code,
      title: page.title,
      area: "Pages",
      icon: <page.icon />,
      shortcut: page.shortcut,
      run: () => void navigate(page.path),
    })),
    {
      code: "VI02",
      title: "Filter tasks",
      area: "Views",
      icon: <IconFilter />,
      shortcut: "filter",
      run: () => runOnList(() => setFilterOpen(true)),
    },
    ...DUE_FILTERS.map((due, index) => ({
      code: `VI${10 + index}`,
      title: `Show ${due.label.toLowerCase()}`,
      area: "Due tasks",
      icon: <DueLevelIcon level={due.level} />,
      run: () => runOnList(() => showOnly("due", due.value)),
    })),
    ...LAYOUTS.map((layout, index) => ({
      code: `VI${20 + index}`,
      title: `Show as ${layout.label.toLowerCase()}`,
      area: "Layout",
      icon: <layout.icon />,
      run: () => runOnList(() => change({ layout: layout.value })),
    })),
    {
      code: "AU01",
      title: "New automation",
      area: "Automations",
      icon: <IconBolt />,
      run: () => void navigate("/automations/new"),
    },
    {
      code: "IN02",
      title: "Sync now",
      area: "Integrations",
      icon: <IconRefresh />,
      run: () => sync(),
    },
    {
      code: "SE01",
      title: "Switch theme",
      area: "Settings",
      icon: <IconSunMoon />,
      run: () => setTheme(isDarkTheme(theme) ? "light" : "dark"),
    },
    {
      code: "SE02",
      title: "Keyboard shortcuts",
      area: "Settings",
      icon: <IconKeyboard />,
      shortcut: "help",
      run: () => setShortcutsOpen(true),
    },
  ]
}
