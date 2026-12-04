import { useMemo } from "react"

import { useTasks } from "@/features/tasks/queries/use-tasks"
import { taskApps } from "@/features/tasks/utils/task-apps"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { matchesDue } from "@/features/views/utils/filter-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"

export function usePageCounts() {
  const { data: tasks } = useTasks()
  const { data: statuses } = useStatuses()
  const today = useToday()

  return useMemo(() => {
    const counts = new Map<string, number>()
    const archived = new Set(
      (statuses ?? [])
        .filter((status) => status.category === "archived")
        .map((status) => status.id)
    )
    const finished = finishedStatusIds(statuses ?? [])

    function add(path: string) {
      counts.set(path, (counts.get(path) ?? 0) + 1)
    }

    for (const task of tasks ?? []) {
      add(`/status/${task.statusId}`)
      if (archived.has(task.statusId)) continue
      add("/")
      add(`/priority/${task.priority}`)
      for (const app of taskApps(task)) add(`/apps/${app}`)
      if (task.projectId) add(`/projects/${task.projectId}`)
      for (const tagId of task.tagIds) add(`/tags/${tagId}`)
      if (finished.has(task.statusId)) continue
      for (const { value } of DUE_FILTERS) {
        if (matchesDue(task.dueDate, value, today)) add(`/due/${value}`)
      }
    }
    return counts
  }, [tasks, statuses, today])
}
