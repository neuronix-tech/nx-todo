import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useRemoveImported } from "@/features/integrations/hooks/use-remove-imported"
import { useUnchangedCount } from "@/features/integrations/queries/use-unchanged-count"
import { countOf } from "@/lib/format/count-of"
import type { Provider } from "@/types/bindings/integrations"

import { SettingRow } from "@/components/data-display/setting-rows"
import { PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { Button } from "@/components/ui/button"

export function RemoveImported({ provider }: { provider: Provider }) {
  const { label, itemsLabel } = INTEGRATION_DETAILS[provider]
  const { data: count = 0 } = useUnchangedCount(provider)
  const { askToRemove, isPending } = useRemoveImported()
  const tasks = countOf(count, "tasks")

  if (count === 0) return null

  return (
    <PageSection title="Added tasks">
      <SettingsCard>
        <SettingRow
          label={`${tasks} you haven't changed`}
          hint={`Remove them to start over. Your ${itemsLabel} stay in ${label}.`}
          control={
            <Button
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => askToRemove(provider)}
            >
              Remove {tasks}
            </Button>
          }
        />
      </SettingsCard>
    </PageSection>
  )
}
