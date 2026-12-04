import { useQueries } from "@tanstack/react-query"

import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { getAvailableItems } from "@/features/integrations/services/get-available-items"

const FRESH_MS = 60_000

export function useAvailableItems(isEnabled: boolean) {
  const { data: integrations = [] } = useIntegrations()
  const connected = integrations.filter((integration) => integration.isEnabled)

  return useQueries({
    queries: connected.map(({ provider }) => ({
      queryKey: ["external", "items", provider],
      queryFn: () => getAvailableItems(provider),
      enabled: isEnabled,
      staleTime: FRESH_MS,
    })),
    combine: (results) => ({
      isLoading: results.some((result) => result.isLoading),
      items: results.flatMap((result) => result.data ?? []),
    }),
  })
}
