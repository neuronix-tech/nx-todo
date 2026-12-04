import { useQuery } from "@tanstack/react-query"

import { getIntegrations } from "@/features/integrations/services/get-integrations"

export function useIntegrations(refetchInterval: number | false = false) {
  return useQuery({
    queryKey: ["integrations"],
    queryFn: getIntegrations,
    refetchInterval,
  })
}
