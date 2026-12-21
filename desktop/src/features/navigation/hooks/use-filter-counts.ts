import { useMemo } from "react"

import { taskApps } from "@/features/tasks/utils/task-apps"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { usePageTasks } from "@/features/views/hooks/use-page-tasks"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { filterTasks, matchesDue } from "@/features/views/utils/filter-tasks"
import { isOlderTask } from "@/features/views/utils/is-older-task"
import { useToday } from "@/hooks/dates/use-today"
import type { Task } from "@/types/bindings/tasks"
import type { ViewFilters } from "@/types/bindings/views"

function countBy(tasks: Task[], read: (task: Task) => (string | null)[]) {
  const counts = new Map<string, number>()
  for (const key of tasks.flatMap(read)) {
    if (key !== null) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

export function useFilterCounts(): Record<
  keyof ViewFilters,
  Map<string, number>
> {
  const { tasks, rule } = usePageTasks()
  const { filters } = usePageView()
  const today = useToday()

  return useMemo(() => {
    const { finishedIds } = rule
    const shown = (tasks ?? []).filter((task) => !isOlderTask(task, rule))

    function without(key: keyof ViewFilters) {
      return filterTasks(shown, filters, { today, finishedIds }, key)
    }

    return {
      statusIds: countBy(without("statusIds"), (task) => [task.statusId]),
      priorities: countBy(without("priorities"), (task) => [task.priority]),
      tagIds: countBy(without("tagIds"), (task) => task.tagIds),
      apps: countBy(without("apps"), taskApps),
      projectIds: countBy(without("projectIds"), (task) => [task.projectId]),
      work: countBy(without("work"), (task) =>
        task.finishedWork ? ["finished"] : []
      ),
      due: countBy(
        without("due").filter((task) => !finishedIds.has(task.statusId)),
        (task) =>
          DUE_FILTERS.map(({ value }) => value).filter((due) =>
            matchesDue(task.dueDate, due, today)
          )
      ),
    }
  }, [tasks, rule, filters, today])
}
