import { useQueries } from "@tanstack/react-query"

import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { getSources } from "@/features/projects/services/get-sources"

export function useAvailableSources() {
  const { data: integrations = [] } = useIntegrations()
  const queries = useQueries({
    queries: integrations
      .filter(({ isEnabled, isBuiltIn }) => isEnabled && !isBuiltIn)
      .map(({ provider }) => ({
        queryKey: ["external", "sources", provider],
        queryFn: () => getSources(provider),
        staleTime: 60_000,
      })),
  })

  return {
    sources: queries.flatMap(({ data }) => data ?? []),
    isLoading: queries.some(({ isLoading }) => isLoading),
    isConnected: queries.length > 0,
    error: queries.find(({ error }) => error !== null)?.error,
  }
}
