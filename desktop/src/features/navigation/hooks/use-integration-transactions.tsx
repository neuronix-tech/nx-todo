import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useSetIntegrationEnabled } from "@/features/integrations/hooks/use-set-integration-enabled"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { addNewItems } from "@/features/integrations/services/add-new-items"
import { useRemoveImported } from "@/features/integrations/hooks/use-remove-imported"
import { syncNow } from "@/features/integrations/services/sync-now"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"

import { successToast } from "@/components/feedback/form-toast"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconRefresh } from "@tabler/icons-react"

export function useIntegrationTransactions(): GlobalTransaction[] {
  const { data: integrations = [] } = useIntegrations()
  const { mutate: sync } = useDesktopMutation(syncNow)
  const { setEnabled } = useSetIntegrationEnabled()
  const { mutate: addAll } = useDesktopMutation(addNewItems, {
    onSuccess: (count) => successToast(`${countOf(count, "items")} added.`),
  })
  const { askToRemove } = useRemoveImported()

  return [
    {
      code: "IN02",
      title: "Check apps for changes",
      keywords: "sync now refresh",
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
    ...integrations
      .filter(({ isEnabled, newItems }) => isEnabled && newItems > 0)
      .map(({ provider, newItems }) => {
        const { label, codePrefix, itemsLabel } = INTEGRATION_DETAILS[provider]
        return {
          code: `${codePrefix}03`,
          title: `Add ${countOf(newItems, `new ${itemsLabel}`)} from ${label}`,
          area: "Integrations",
          keywords: "sync now import",
          icon: <ResourceIcon provider={provider} />,
          run: () => addAll(provider),
        }
      }),
    ...integrations
      .filter(({ isBuiltIn }) => !isBuiltIn)
      .map(({ provider }) => {
        const { label, codePrefix } = INTEGRATION_DETAILS[provider]
        return {
          code: `${codePrefix}09`,
          title: `Remove unchanged tasks from ${label}`,
          area: "Integrations",
          icon: <ResourceIcon provider={provider} />,
          run: () => askToRemove(provider),
        }
      }),
  ]
}
