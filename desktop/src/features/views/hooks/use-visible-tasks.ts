import { useMemo } from "react"

import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useViewStore } from "@/features/views/store/view-store"
import { filterTasks } from "@/features/views/utils/filter-tasks"
import { sortTasks } from "@/features/views/utils/sort-tasks"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"
import { useStatuses } from "@/features/workflow/queries/use-statuses"

export function useVisibleTasks() {
  const filters = useViewStore((state) => state.filters)
  const sort = useViewStore((state) => state.sort)
  const { data: tasks } = useTasks()
  const { data: statuses } = useStatuses()

  const today = useToday()

  return useMemo(() => {
    const shownStatuses = (statuses ?? []).filter((status) =>
      filters.statusIds.length > 0
        ? filters.statusIds.includes(status.id)
        : status.category !== "archived"
    )
    const shownIds = new Set(shownStatuses.map((status) => status.id))
    const visible = filterTasks(tasks ?? [], filters, {
      today,
      finishedIds: finishedStatusIds(statuses ?? []),
    }).filter((task) => shownIds.has(task.statusId))
    return {
      isLoading: !tasks || !statuses,
      total: tasks?.length ?? 0,
      statuses: shownStatuses,
      tasks: sortTasks(visible, sort),
    }
  }, [filters, sort, tasks, statuses, today])
}
