import { useQuery } from "@tanstack/react-query"

import { getActivity } from "@/features/tasks/services/get-activity"

export function useActivity(taskId: string) {
  return useQuery({
    queryKey: ["activity", taskId],
    queryFn: () => getActivity(taskId),
  })
}
