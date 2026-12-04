import { useQuery } from "@tanstack/react-query"

import { getTaskText } from "@/features/tasks/services/get-task-text"

export function useTaskText(taskId: string) {
  return useQuery({
    queryKey: ["task-text", taskId],
    queryFn: () => getTaskText(taskId),
  })
}
