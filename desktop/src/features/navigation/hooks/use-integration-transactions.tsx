import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { setIntegrationEnabled } from "@/features/integrations/services/set-integration-enabled"
import { syncNow } from "@/features/integrations/services/sync-now"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Provider } from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconRefresh } from "@tabler/icons-react"

interface Change {
  provider: Provider
  isEnabled: boolean
}

export function useIntegrationTransactions(): GlobalTransaction[] {
  const { data: integrations = [] } = useIntegrations()
  const { mutate: sync } = useDesktopMutation(syncNow)
  const { mutate: setEnabled } = useDesktopMutation(
    ({ provider, isEnabled }: Change) =>
      setIntegrationEnabled(provider, isEnabled),
    {
      onSuccess: (_, { provider, isEnabled }) =>
        successToast(
          `${INTEGRATION_DETAILS[provider].label} ${isEnabled ? "connected" : "disconnected"}.`
        ),
    }
  )

  return [
    {
      code: "IN02",
      title: "Sync now",
      area: "Integrations",
      icon: <IconRefresh />,
      run: () => sync(),
    },
    ...integrations.map(({ provider, isEnabled }) => {
      const { label, codePrefix } = INTEGRATION_DETAILS[provider]
      return {
        code: `${codePrefix}02`,
        title: `${isEnabled ? "Disconnect" : "Connect"} ${label}`,
        area: "Integrations",
        icon: <ResourceIcon provider={provider} />,
        run: () => setEnabled({ provider, isEnabled: !isEnabled }),
      }
    }),
  ]
}
