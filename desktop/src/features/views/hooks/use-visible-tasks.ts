import { useMemo } from "react"

import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { usePageTasks } from "@/features/views/hooks/use-page-tasks"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useTaskSearch } from "@/features/views/hooks/use-task-search"
import { filterTasks } from "@/features/views/utils/filter-tasks"
import { isOlderTask } from "@/features/views/utils/is-older-task"
import { searchTasks } from "@/features/views/utils/search-tasks"
import { sortTasks } from "@/features/views/utils/sort-tasks"
import { orderStatuses } from "@/features/workflow/utils/order-statuses"
import { useToday } from "@/hooks/dates/use-today"

export function useVisibleTasks() {
  const { filters, sort, layout } = usePageView()
  const { value: search } = useTaskSearch()
  const { data: projects } = useProjects()
  const { data: tags } = useTags()
  const { tasks, statuses, otherCount, rule } = usePageTasks()
  const today = useToday()

  return useMemo(() => {
    const { statusIds } = filters
    const shown = orderStatuses(statuses ?? [], layout).filter(
      ({ id }) => statusIds.length === 0 || statusIds.includes(id)
    )
    const names = new Map(
      [...(projects ?? []), ...(tags ?? [])].map(({ id, name }) => [id, name])
    )
    const found = searchTasks(tasks ?? [], search, (task) =>
      [task.projectId, ...task.tagIds]
        .map((id) => (id && names.get(id)) ?? "")
        .join(" ")
    )
    const matching = filterTasks(found, filters, {
      today,
      finishedIds: rule.finishedIds,
    })
    const olderCounts = new Map<string, number>()
    const visible = matching.filter((task) => {
      if (!isOlderTask(task, rule)) return true
      const count = olderCounts.get(task.statusId) ?? 0
      olderCounts.set(task.statusId, count + 1)
      return false
    })
    return {
      isLoading: !tasks || !statuses,
      total: tasks?.length ?? 0,
      otherCount,
      statuses: shown,
      tasks: sortTasks(visible, sort),
      olderCounts,
    }
  }, [
    search,
    projects,
    tags,
    filters,
    sort,
    layout,
    tasks,
    statuses,
    otherCount,
    rule,
    today,
  ])
}
