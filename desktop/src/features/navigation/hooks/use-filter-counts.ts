import { useMemo } from "react"

import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useViewStore } from "@/features/views/store/view-store"
import { filterTasks } from "@/features/views/utils/filter-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { Task } from "@/types/bindings/tasks"

function countBy(tasks: Task[], read: (task: Task) => (string | null)[]) {
  const counts = new Map<string, number>()
  for (const key of tasks.flatMap(read)) {
    if (key !== null) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

export function useFilterCounts() {
  const { data: tasks } = useTasks()
  const { data: statuses } = useStatuses()
  const filters = useViewStore((state) => state.filters)

  return useMemo(() => {
    const all = tasks ?? []
    const archived = new Set(
      (statuses ?? [])
        .filter((status) => status.category === "archived")
        .map((status) => status.id)
    )
    const active = all.filter((task) => !archived.has(task.statusId))
    const pool = filters.statusIds.length > 0 ? all : active

    return {
      total: active.length,
      statuses: countBy(filterTasks(all, filters, "statusIds"), (task) => [
        task.statusId,
      ]),
      priorities: countBy(filterTasks(pool, filters, "priorities"), (task) => [
        task.priority,
      ]),
      tags: countBy(
        filterTasks(pool, filters, "tagIds"),
        (task) => task.tagIds
      ),
      sources: countBy(filterTasks(pool, filters, "sources"), (task) => [
        task.source,
      ]),
      projects: countBy(filterTasks(pool, filters, "projectIds"), (task) => [
        task.projectId,
      ]),
      due: filterTasks(pool, filters, "due"),
    }
  }, [tasks, statuses, filters])
}
