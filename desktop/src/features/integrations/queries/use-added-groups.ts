import { queryOptions, useQuery } from "@tanstack/react-query"

import { getAddedGroups } from "@/features/integrations/services/get-added-groups"
import type { Provider } from "@/types/bindings/integrations"

export function addedGroupsQuery(provider: Provider) {
  return queryOptions({
    queryKey: ["added-groups", provider],
    queryFn: () => getAddedGroups(provider),
  })
}

export function useAddedGroups(provider: Provider) {
  return useQuery(addedGroupsQuery(provider))
}
