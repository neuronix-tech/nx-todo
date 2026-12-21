import { useNavigate } from "react-router"

import { usePageCounts } from "@/features/navigation/hooks/use-page-counts"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import {
  useFilterChoices,
  type FilterChoice,
} from "@/features/views/hooks/use-filter-choices"
import { useFinishedRule } from "@/features/views/hooks/use-finished-rule"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useViewStore } from "@/features/views/store/view-store"
import { buildFilters } from "@/features/views/utils/build-filters"
import { filterTasks } from "@/features/views/utils/filter-tasks"
import { isOlderTask } from "@/features/views/utils/is-older-task"
import { matchFilters } from "@/features/views/utils/match-filters"
import { useToday } from "@/hooks/dates/use-today"

interface QuickList {
  choices: FilterChoice[]
  score: number
  count: number
  open: () => void
}

const MAIN_PAGE = "/"

function listPath(choices: FilterChoice[]): string {
  const [only] = choices
  if (choices.length === 0) return MAIN_PAGE
  if (only && choices.length === 1) return `/${only.page}/${only.value}`
  const pairs = choices.map(({ key, value }) => [key, value])
  return `/show/${new URLSearchParams(pairs).toString()}`
}

export function useQuickLists(): (search: string) => QuickList[] {
  const choices = useFilterChoices()
  const { data: tasks = [] } = useTasks()
  const rule = useFinishedRule()
  const pageCounts = usePageCounts()
  const today = useToday()
  const pages = useViewStore((state) => state.pages)
  const changePage = useViewStore((state) => state.changePage)
  const changeTab = useViewStore((state) => state.changeTab)
  const { config } = usePageView()
  const navigate = useNavigate()

  function countTasks(chosen: FilterChoice[]): number {
    if (chosen.length === 1) return pageCounts.get(listPath(chosen)) ?? 0
    const filters = buildFilters(chosen.map(({ key, value }) => [key, value]))
    return filterTasks(tasks, filters, {
      today,
      finishedIds: rule.finishedIds,
    }).filter((task) => !isOlderTask(task, rule)).length
  }

  return (search) =>
    matchFilters(search, choices).map((match) => ({
      ...match,
      count: countTasks(match.choices),
      open: () => {
        const path = listPath(match.choices)
        if (match.choices.length === 0) changeTab(path, "all")
        if (match.choices.length > 1) {
          const filters = buildFilters(
            match.choices.map(({ key, value }) => [key, value])
          )
          changePage(path, { ...(pages[path] ?? config), filters })
        }
        void navigate(path)
      },
    }))
}
