import { useMemo } from "react"

import { useTasks } from "@/features/tasks/queries/use-tasks"
import { taskApps } from "@/features/tasks/utils/task-apps"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { useFinishedRule } from "@/features/views/hooks/use-finished-rule"
import { useViewStore } from "@/features/views/store/view-store"
import { matchesDue } from "@/features/views/utils/filter-tasks"
import { isOlderTask } from "@/features/views/utils/is-older-task"
import { isInTab, pageTab } from "@/features/views/utils/page-tabs"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { useToday } from "@/hooks/dates/use-today"

export function usePageCounts(): Map<string, number> {
  const { data: tasks } = useTasks()
  const { data: statuses } = useStatuses()
  const tabs = useViewStore((state) => state.tabs)
  const rule = useFinishedRule()
  const today = useToday()

  return useMemo(() => {
    const counts = new Map<string, number>()
    const categories = new Map(
      (statuses ?? []).map(({ id, category }) => [id, category])
    )

    for (const task of tasks ?? []) {
      const category = categories.get(task.statusId)
      const isOlder = isOlderTask(task, rule)
      const add = (path: string) => {
        const isShown = !isOlder && isInTab(category, pageTab(path, tabs))
        counts.set(path, (counts.get(path) ?? 0) + (isShown ? 1 : 0))
      }
      const statusPath = `/status/${task.statusId}`
      counts.set(statusPath, (counts.get(statusPath) ?? 0) + 1)
      add("/")
      add(`/priority/${task.priority}`)
      for (const app of taskApps(task)) add(`/apps/${app}`)
      if (task.projectId) add(`/projects/${task.projectId}`)
      for (const tagId of task.tagIds) add(`/tags/${tagId}`)
      if (task.finishedWork) add("/work/finished")
      if (rule.finishedIds.has(task.statusId)) continue
      for (const { value } of DUE_FILTERS) {
        if (matchesDue(task.dueDate, value, today)) add(`/due/${value}`)
      }
    }
    return counts
  }, [tasks, statuses, tabs, rule, today])
}
