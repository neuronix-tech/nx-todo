import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"

export function useOpenTasks() {
  const { data: tasks = [] } = useTasks()
  const { data: statuses = [] } = useStatuses()
  const finished = finishedStatusIds(statuses)
  return tasks.filter((task) => !finished.has(task.statusId))
}
