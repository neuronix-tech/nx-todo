import { useMemo } from "react"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import { useFinishedRule } from "@/features/views/hooks/use-finished-rule"
import { usePageStatuses } from "@/features/views/hooks/use-page-statuses"
import { filterTasks } from "@/features/views/utils/filter-tasks"
import type { FinishedRule } from "@/features/views/utils/is-older-task"
import { useToday } from "@/hooks/dates/use-today"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

interface PageTasks {
  tasks: Task[] | undefined
  statuses: Status[] | undefined
  otherCount: number
  rule: FinishedRule
}

export function usePageTasks(): PageTasks {
  const { scope } = useTaskListPage()
  const { data: tasks } = useTasks()
  const shown = usePageStatuses()
  const limitRule = useFinishedRule()
  const today = useToday()

  return useMemo(() => {
    const isOneStatus = scope?.statusIds !== undefined
    const rule = isOneStatus ? { ...limitRule, since: null } : limitRule
    const shownIds = new Set(shown?.map(({ id }) => id))
    const inScope =
      tasks && scope
        ? filterTasks(
            tasks,
            { ...EMPTY_FILTERS, ...scope },
            { today, finishedIds: rule.finishedIds }
          )
        : tasks
    const inTab = inScope?.filter(({ statusId }) => shownIds.has(statusId))
    return {
      tasks: inTab,
      statuses: shown,
      otherCount: (inScope?.length ?? 0) - (inTab?.length ?? 0),
      rule,
    }
  }, [tasks, scope, shown, limitRule, today])
}
