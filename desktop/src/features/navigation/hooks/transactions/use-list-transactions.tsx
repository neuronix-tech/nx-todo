import { useNavigate } from "react-router"

import { useQuickLists } from "@/features/navigation/hooks/use-quick-lists"
import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { DAILY_PRIORITIES } from "@/features/daily-priorities/constants/daily-priorities"
import { useOpenDailyPriorities } from "@/features/daily-priorities/hooks/use-open-daily-priorities"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { LAYOUTS } from "@/features/views/constants/layouts"
import { SORTS } from "@/features/views/constants/sorts"
import { TASK_TABS } from "@/features/views/constants/task-tabs"
import { useShowTab } from "@/features/views/hooks/use-show-tab"
import { useActiveFilters } from "@/features/views/hooks/use-active-filters"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useFilterMenuStore } from "@/features/views/store/filter-menu-store"
import { useSaveViewStore } from "@/features/views/store/save-view-store"

import { errorToast } from "@/components/feedback/form-toast"
import { DueLevelIcon } from "@/features/tasks/components/badges/due-level-icon"
import {
  IconArrowsSort,
  IconDeviceFloppy,
  IconFilter,
  IconFilterOff,
  IconLayoutList,
  IconListSearch,
  IconSunrise,
} from "@tabler/icons-react"

export function useListTransactions(): GlobalTransaction[] {
  const setFilterOpen = useFilterMenuStore((state) => state.setOpen)
  const openSave = useSaveViewStore((state) => state.openSave)
  const { path, view, isDailyPriorities } = useTaskListPage()
  const { change, showOnly, clearFilters } = usePageView()
  const hasFilters = useActiveFilters().length > 0
  const navigate = useNavigate()
  const showTab = useShowTab()
  const openDailyPriorities = useOpenDailyPriorities()
  const findLists = useQuickLists()

  function runOnList(action: () => void) {
    void navigate(path)
    action()
  }

  const filtered: GlobalTransaction[] = [
    {
      code: "VI03",
      title: "Clear filters",
      area: "Views",
      icon: <IconFilterOff />,
      run: () => runOnList(clearFilters),
    },
  ]
  const savable: GlobalTransaction[] = [
    {
      code: "VI01",
      title: "Save view",
      area: "Views",
      icon: <IconDeviceFloppy />,
      run: () => runOnList(openSave),
    },
  ]

  return [
    ...(hasFilters && !view && !isDailyPriorities ? savable : []),
    {
      code: "VI02",
      title: "Filter tasks",
      area: "Views",
      icon: <IconFilter />,
      shortcut: "filter",
      run: () => runOnList(() => setFilterOpen(true)),
    },
    ...(hasFilters ? filtered : []),
    {
      code: "VI04",
      title: "Show tasks that match several filters",
      area: "Views",
      icon: <IconListSearch />,
      ask: { placeholder: "Type your filters, for example: urgent today" },
      run: (search) => {
        const [list] = findLists(search)
        if (list) list.open()
        else
          errorToast(
            `No filters match “${search}”. Try something like “urgent today”.`
          )
      },
    },
    ...DUE_FILTERS.map((due, index) => ({
      code: `VI${10 + index}`,
      title: due.action,
      area: "Due tasks",
      icon: <DueLevelIcon level={due.level} />,
      run: () => runOnList(() => showOnly("due", due.value)),
    })),
    {
      code: "VI05",
      title: DAILY_PRIORITIES.action,
      area: "Views",
      icon: <IconSunrise />,
      run: openDailyPriorities,
    },
    ...TASK_TABS.map(({ value, code, action, keywords, shortcut }) => ({
      code,
      title: action,
      area: "Views",
      keywords,
      icon: <IconLayoutList />,
      shortcut,
      run: () => showTab(value),
    })),
    ...LAYOUTS.map((layout, index) => ({
      code: `VI${20 + index}`,
      title: `Show as ${layout.label.toLowerCase()}`,
      area: "Layout",
      icon: <layout.icon />,
      run: () => runOnList(() => change({ layout: layout.value })),
    })),
    ...SORTS.map((sort, index) => ({
      code: `VI${30 + index}`,
      title: `Sort by ${sort.label.toLowerCase()}`,
      area: "Order",
      icon: <IconArrowsSort />,
      run: () => runOnList(() => change({ sort: sort.value })),
    })),
  ]
}
