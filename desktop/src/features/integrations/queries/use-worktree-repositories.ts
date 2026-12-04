import { useQuery } from "@tanstack/react-query"

import { getWorktreeRepositories } from "@/features/integrations/services/get-worktree-repositories"

export function useWorktreeRepositories(isEnabled: boolean) {
  return useQuery({
    queryKey: ["external", "worktree-repositories"],
    queryFn: getWorktreeRepositories,
    enabled: isEnabled,
  })
}
