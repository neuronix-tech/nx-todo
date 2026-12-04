import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import type { Provider } from "@/types/bindings/integrations"

export function useIsIntegrationEnabled(provider: Provider): boolean {
  const { data: integrations = [] } = useIntegrations()
  return integrations.some(
    (integration) => integration.provider === provider && integration.isEnabled
  )
}
