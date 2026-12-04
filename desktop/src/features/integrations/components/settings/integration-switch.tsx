import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useSetIntegrationEnabled } from "@/features/integrations/hooks/use-set-integration-enabled"
import type { IntegrationOverview } from "@/types/bindings/integrations"

import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"

export function IntegrationSwitch({
  integration,
}: {
  integration: IntegrationOverview
}) {
  const { label } = INTEGRATION_DETAILS[integration.provider]
  const { setEnabled, isPending } = useSetIntegrationEnabled()

  if (isPending) return <Spinner />

  return (
    <Switch
      aria-label={`Connect ${label}`}
      checked={integration.isEnabled}
      onCheckedChange={(isEnabled) =>
        setEnabled({ provider: integration.provider, isEnabled })
      }
    />
  )
}
