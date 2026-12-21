import { useQuery } from "@tanstack/react-query"

import { checkTasksDeletion } from "@/features/tasks/services/check-tasks-deletion"

export function useTasksDeletionCheck(taskIds: string[] | null) {
  return useQuery({
    queryKey: ["external", "task-deletion", taskIds],
    queryFn: () => checkTasksDeletion(taskIds ?? []),
    enabled: taskIds !== null,
    staleTime: 0,
    gcTime: 0,
  })
}
