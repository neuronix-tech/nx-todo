import { useQuery } from "@tanstack/react-query"

import { getLinearTeams } from "@/features/integrations/services/get-linear-teams"

export function useLinearTeams(isEnabled: boolean) {
  return useQuery({
    queryKey: ["external", "linear-teams"],
    queryFn: getLinearTeams,
    enabled: isEnabled,
  })
}
