import { useQueryClient } from "@tanstack/react-query"

import { findTasks } from "@/features/focus/utils/find-tasks"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

export function useTaskLookup() {
  const queryClient = useQueryClient()
  useTasks()
  useStatuses()

  function readTasks() {
    return queryClient.getQueryData<Task[]>(["tasks"])
  }

  function hasTask(taskId: string) {
    return readTasks()?.some(({ id }) => id === taskId) ?? true
  }

  function hasMatch(query: string) {
    const tasks = readTasks() ?? []
    const statuses = queryClient.getQueryData<Status[]>(["statuses"]) ?? []
    return findTasks(tasks, statuses, query).length > 0
  }

  return { hasTask, hasMatch }
}
