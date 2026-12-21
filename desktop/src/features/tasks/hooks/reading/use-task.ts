import { useTasks } from "@/features/tasks/queries/use-tasks"

export function useTask(taskId: string | null) {
  const { data: tasks } = useTasks()
  return tasks?.find((task) => task.id === taskId) ?? null
}
