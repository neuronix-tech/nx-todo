import { useMemo } from "react"

import { useTasks } from "@/features/tasks/queries/use-tasks"
import { usePageTasks } from "@/features/views/hooks/use-page-tasks"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { filterTasks, matchesDue } from "@/features/views/utils/filter-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"
import type { Task } from "@/types/bindings/tasks"

function countBy(tasks: Task[], read: (task: Task) => (string | null)[]) {
  const counts = new Map<string, number>()
  for (const key of tasks.flatMap(read)) {
    if (key !== null) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

export function useFilterCounts() {
  const { data: allTasks } = useTasks()
  const tasks = usePageTasks()
  const { data: statuses } = useStatuses()
  const { filters } = usePageView()

  const today = useToday()

  return useMemo(() => {
    const all = tasks ?? []
    const archived = new Set(
      (statuses ?? [])
        .filter((status) => status.category === "archived")
        .map((status) => status.id)
    )
    const active = all.filter((task) => !archived.has(task.statusId))
    const everywhere = (allTasks ?? []).filter(
      (task) => !archived.has(task.statusId)
    )
    const context = { today, finishedIds: finishedStatusIds(statuses ?? []) }
    const pool = filters.statusIds.length > 0 ? all : active

    return {
      total: everywhere.length,
      statuses: countBy(
        filterTasks(all, filters, context, "statusIds"),
        (task) => [task.statusId]
      ),
      priorities: countBy(
        filterTasks(pool, filters, context, "priorities"),
        (task) => [task.priority]
      ),
      tags: countBy(
        filterTasks(pool, filters, context, "tagIds"),
        (task) => task.tagIds
      ),
      sources: countBy(
        filterTasks(pool, filters, context, "sources"),
        (task) => [task.source]
      ),
      projects: countBy(
        filterTasks(everywhere, filters, context, "projectIds"),
        (task) => [task.projectId]
      ),
      due: countBy(
        filterTasks(pool, filters, context, "due").filter(
          (task) => !context.finishedIds.has(task.statusId)
        ),
        (task) =>
          DUE_FILTERS.map(({ value }) => value).filter((due) =>
            matchesDue(task.dueDate, due, today)
          )
      ),
    }
  }, [allTasks, tasks, statuses, filters, today])
}
