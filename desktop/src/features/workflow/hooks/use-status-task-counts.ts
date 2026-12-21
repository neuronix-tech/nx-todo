import { useMemo } from "react"

import { useTasks } from "@/features/tasks/queries/use-tasks"

export function useStatusTaskCounts(): Map<string, number> {
  const { data: tasks } = useTasks()

  return useMemo(() => {
    const counts = new Map<string, number>()
    for (const { statusId } of tasks ?? []) {
      counts.set(statusId, (counts.get(statusId) ?? 0) + 1)
    }
    return counts
  }, [tasks])
}
