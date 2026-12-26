import { useQuery } from "@tanstack/react-query"

import { checkWorktrees } from "@/features/tasks/services/check-worktrees"

export function useWorktreesCheck(taskIds: string[], isEnabled: boolean) {
  return useQuery({
    queryKey: ["external", "worktrees", taskIds],
    queryFn: () => checkWorktrees(taskIds),
    enabled: isEnabled && taskIds.length > 0,
    staleTime: 0,
    gcTime: 0,
  })
}
