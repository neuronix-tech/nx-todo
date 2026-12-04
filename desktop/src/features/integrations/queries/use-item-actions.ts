import { useQueries } from "@tanstack/react-query"

import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { getItemActions } from "@/features/integrations/services/get-item-actions"

export function useItemActions() {
  const { data: integrations = [] } = useIntegrations()
  const connected = integrations.filter((integration) => integration.isEnabled)

  return useQueries({
    queries: connected.map(({ provider }) => ({
      queryKey: ["item-actions", provider],
      queryFn: () => getItemActions(provider),
    })),
    combine: (results) =>
      connected.flatMap(({ provider }, index) =>
        (results[index]?.data ?? []).map((action) => ({ provider, action }))
      ),
  })
}
