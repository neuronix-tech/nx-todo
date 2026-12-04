import { useQuery } from "@tanstack/react-query"

import { getItemDetails } from "@/features/integrations/services/get-item-details"

const REFRESH_MS = 30_000

export function itemDetailsKey(resourceId: string) {
  return ["external", "item", resourceId]
}

export function useItemDetails(resourceId: string, isEnabled = true) {
  return useQuery({
    queryKey: itemDetailsKey(resourceId),
    queryFn: () => getItemDetails(resourceId),
    enabled: isEnabled,
    staleTime: REFRESH_MS,
    refetchInterval: REFRESH_MS,
  })
}
