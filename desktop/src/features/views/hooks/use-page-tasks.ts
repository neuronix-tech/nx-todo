import { useMemo } from "react"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useTasks } from "@/features/tasks/queries/use-tasks"

export function usePageTasks() {
  const projectId = useTaskListPage().project?.id
  const { data: tasks } = useTasks()

  return useMemo(
    () =>
      projectId ? tasks?.filter((task) => task.projectId === projectId) : tasks,
    [tasks, projectId]
  )
}
