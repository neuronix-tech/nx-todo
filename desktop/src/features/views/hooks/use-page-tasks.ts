import { useMemo } from "react"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import { filterTasks } from "@/features/views/utils/filter-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"

export function usePageTasks() {
  const { scope } = useTaskListPage()
  const { data: tasks } = useTasks()
  const { data: statuses } = useStatuses()
  const today = useToday()

  return useMemo(
    () =>
      tasks && scope
        ? filterTasks(
            tasks,
            { ...EMPTY_FILTERS, ...scope },
            { today, finishedIds: finishedStatusIds(statuses ?? []) }
          )
        : tasks,
    [tasks, scope, statuses, today]
  )
}
