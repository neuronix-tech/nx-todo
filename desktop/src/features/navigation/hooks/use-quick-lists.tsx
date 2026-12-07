import { useNavigate } from "react-router"

import { useTasks } from "@/features/tasks/queries/use-tasks"
import {
  useFilterChoices,
  type FilterChoice,
} from "@/features/views/hooks/use-filter-choices"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useViewStore } from "@/features/views/store/view-store"
import { buildFilters } from "@/features/views/utils/build-filters"
import { filterTasks } from "@/features/views/utils/filter-tasks"
import { matchFilters } from "@/features/views/utils/match-filters"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"

interface QuickList {
  choices: FilterChoice[]
  score: number
  count: number
  open: () => void
}

function listPath(choices: FilterChoice[]): string {
  const [only] = choices
  if (choices.length === 0) return "/"
  if (only && choices.length === 1) return `/${only.page}/${only.value}`
  const pairs = choices.map(({ key, value }) => [key, value])
  return `/show/${new URLSearchParams(pairs).toString()}`
}

export function useQuickLists(): (search: string) => QuickList[] {
  const choices = useFilterChoices()
  const { data: tasks = [] } = useTasks()
  const { data: statuses = [] } = useStatuses()
  const today = useToday()
  const pages = useViewStore((state) => state.pages)
  const changePage = useViewStore((state) => state.changePage)
  const { config } = usePageView()
  const navigate = useNavigate()

  function countTasks(chosen: FilterChoice[]): number {
    const filters = buildFilters(chosen.map(({ key, value }) => [key, value]))
    const archived = statuses
      .filter(({ category }) => category === "archived")
      .map(({ id }) => id)
    return filterTasks(tasks, filters, {
      today,
      finishedIds: finishedStatusIds(statuses),
    }).filter(
      ({ statusId }) =>
        filters.statusIds.length > 0 || !archived.includes(statusId)
    ).length
  }

  return (search) =>
    matchFilters(search, choices).map((match) => ({
      ...match,
      count: countTasks(match.choices),
      open: () => {
        const path = listPath(match.choices)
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
