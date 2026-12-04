import { useItemActions } from "@/features/integrations/queries/use-item-actions"
import type { Provider } from "@/types/bindings/integrations"

import { SettingRow } from "@/components/data-display/setting-rows"
import { PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { Kbd } from "@/components/ui/kbd"

export function IntegrationActions({ provider }: { provider: Provider }) {
  const actions = useItemActions().filter(
    (entry) => entry.provider === provider
  )

  if (actions.length === 0) return null

  return (
    <PageSection
      title="What you can do"
      description="From a task, from search with its code, or in an automation."
    >
      <SettingsCard>
        {actions.map(({ action }) => (
          <SettingRow
            key={action.key}
            label={action.label}
            control={<Kbd>{action.code}</Kbd>}
          />
        ))}
      </SettingsCard>
    </PageSection>
  )
}
