import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { getNewItems } from "@/features/integrations/services/get-new-items"
import type { IntegrationOverview } from "@/types/bindings/integrations"

export function useNewItems(integration: IntegrationOverview) {
  const { provider, settings, mappings, newItems } = integration
  const choices = mappings.map(({ externalStatus, statusId }) => [
    externalStatus,
    statusId,
  ])
  return useQuery({
    queryKey: [
      "external",
      "new-items",
      provider,
      settings.assignProject,
      choices,
      newItems,
    ],
    queryFn: () => getNewItems(provider),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}
