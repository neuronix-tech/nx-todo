import { useMemo } from "react"

import { usePageTasks } from "@/features/views/hooks/use-page-tasks"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { useTaskSearch } from "@/features/views/hooks/use-task-search"
import { searchTasks } from "@/features/views/utils/search-tasks"
import { filterTasks } from "@/features/views/utils/filter-tasks"
import { sortTasks } from "@/features/views/utils/sort-tasks"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"
import { useStatuses } from "@/features/workflow/queries/use-statuses"

export function useVisibleTasks() {
  const { filters, sort } = usePageView()
  const { value: search } = useTaskSearch()
  const { data: projects } = useProjects()
  const { data: tags } = useTags()
  const { scope } = useTaskListPage()
  const tasks = usePageTasks()
  const { data: statuses } = useStatuses()

  const today = useToday()

  return useMemo(() => {
    const statusIds = scope?.statusIds ?? filters.statusIds
    const shownStatuses = (statuses ?? []).filter((status) =>
      statusIds.length > 0
        ? statusIds.includes(status.id)
        : status.category !== "archived"
    )
    const shownIds = new Set(shownStatuses.map((status) => status.id))
    const names = new Map(
      [...(projects ?? []), ...(tags ?? [])].map(({ id, name }) => [id, name])
    )
    const found = searchTasks(tasks ?? [], search, (task) =>
      [task.projectId, ...task.tagIds]
        .map((id) => (id && names.get(id)) ?? "")
        .join(" ")
    )
    const visible = filterTasks(found, filters, {
      today,
      finishedIds: finishedStatusIds(statuses ?? []),
    }).filter((task) => shownIds.has(task.statusId))
    const archivedIds = (statuses ?? [])
      .filter((status) => status.category === "archived")
      .map((status) => status.id)
    const possible = (tasks ?? []).filter(
      (task) => statusIds.length > 0 || !archivedIds.includes(task.statusId)
    )
    return {
      isLoading: !tasks || !statuses,
      total: possible.length,
      statuses: shownStatuses,
      tasks: sortTasks(visible, sort),
    }
  }, [scope, search, projects, tags, filters, sort, tasks, statuses, today])
}
