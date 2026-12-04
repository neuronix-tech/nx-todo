import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { setIntegrationEnabled } from "@/features/integrations/services/set-integration-enabled"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { IntegrationOverview } from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"

export function IntegrationSwitch({
  integration,
}: {
  integration: IntegrationOverview
}) {
  const { label } = INTEGRATION_DETAILS[integration.provider]
  const { mutate, isPending } = useDesktopMutation(
    (isEnabled: boolean) =>
      setIntegrationEnabled(integration.provider, isEnabled),
    {
      onSuccess: (_, isEnabled) =>
        successToast(
          isEnabled ? `${label} connected.` : `${label} disconnected.`,
          isEnabled ? "Your work is being imported." : "Its tasks stay here."
        ),
    }
  )

  if (isPending) return <Spinner />

  return (
    <Switch
      aria-label={`Connect ${label}`}
      checked={integration.isEnabled}
      onCheckedChange={(isEnabled) => mutate(isEnabled)}
    />
  )
}
