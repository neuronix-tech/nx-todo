import { ACTIONS } from "@/features/automations/constants/steps"
import type { StepDetail } from "@/features/automations/types/step-detail"
import { itemStepKind } from "@/features/automations/utils/item-step"
import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { useItemActions } from "@/features/integrations/queries/use-item-actions"

import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

export function useActionDetails(): StepDetail[] {
  const { data: integrations = [] } = useIntegrations()
  const enabled = integrations
    .filter((integration) => integration.isEnabled)
    .map((integration) => integration.provider)
  const builtIn = ACTIONS.filter(
    ({ provider }) => !provider || enabled.includes(provider)
  ).map((detail) =>
    detail.provider
      ? {
          ...detail,
          appLabel: INTEGRATION_DETAILS[detail.provider].label,
          icon: <ResourceIcon provider={detail.provider} />,
        }
      : detail
  )
  const items = useItemActions()
    .filter(({ action }) => action.input !== "date" && action.input !== "time")
    .map(({ provider, action }): StepDetail => ({
      kind: itemStepKind(provider, action.key),
      label: action.label,
      provider,
      appLabel: INTEGRATION_DETAILS[provider].label,
      icon: <ResourceIcon provider={provider} />,
      valueKind: action.input === "text" ? "text" : null,
      options: action.input === "choice" ? action.options : undefined,
    }))

  return [...builtIn, ...items]
}
