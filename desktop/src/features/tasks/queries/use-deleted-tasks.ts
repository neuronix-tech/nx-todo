import { useQuery } from "@tanstack/react-query"

import { getDeletedTasks } from "@/features/tasks/services/get-deleted-tasks"

export function useDeletedTasks() {
  return useQuery({ queryKey: ["deleted-tasks"], queryFn: getDeletedTasks })
}
