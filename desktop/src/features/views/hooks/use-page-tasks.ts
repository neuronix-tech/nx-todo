import { useMemo } from "react"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useTasks } from "@/features/tasks/queries/use-tasks"

export function usePageTasks() {
  const { path, project } = useTaskListPage()
  const projectId = project?.id
  const { data: tasks } = useTasks()
  const { data: statuses } = useStatuses()

  return useMemo(() => {
    if (path === "/due") {
      const finished = finishedStatusIds(statuses ?? [])
      return tasks?.filter(
        (task) => task.dueDate && !finished.has(task.statusId)
      )
    }
    return projectId
      ? tasks?.filter((task) => task.projectId === projectId)
      : tasks
  }, [path, tasks, statuses, projectId])
}
