import { useQuery } from "@tanstack/react-query"

import { checkTaskDeletion } from "@/features/tasks/services/check-task-deletion"

export function useTaskDeletionCheck(taskId: string | null) {
  return useQuery({
    queryKey: ["external", "task-deletion", taskId],
    queryFn: () => checkTaskDeletion(taskId ?? ""),
    enabled: taskId !== null,
    staleTime: 0,
    gcTime: 0,
  })
}
