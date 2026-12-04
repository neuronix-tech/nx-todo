import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useRemoveImported } from "@/features/integrations/hooks/use-remove-imported"
import { useAddedGroups } from "@/features/integrations/queries/use-added-groups"
import { countOf } from "@/lib/format/count-of"
import type { Provider } from "@/types/bindings/integrations"

import { SettingRow } from "@/components/data-display/setting-rows"
import { PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { Button } from "@/components/ui/button"

export function RemoveImported({ provider }: { provider: Provider }) {
  const { label, itemsLabel } = INTEGRATION_DETAILS[provider]
  const { data: groups = [] } = useAddedGroups(provider)
  const { askToRemove, isPending } = useRemoveImported()

  if (groups.length === 0) return null

  return (
    <PageSection
      title="Added tasks"
      description={`Remove what you don't want here. Your ${itemsLabel} stay in ${label}.`}
      actions={
        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => askToRemove({ provider, group: null })}
        >
          Remove all
        </Button>
      }
    >
      <SettingsCard>
        {groups.map(({ id, tasks }) => (
          <SettingRow
            key={id}
            label={id || "Other"}
            hint={`${countOf(tasks, "tasks")} you haven't changed`}
            control={
              <Button
                variant="outline"
                size="sm"
                aria-label={`Remove ${id}`}
                disabled={isPending}
                onClick={() => askToRemove({ provider, group: id })}
              >
                Remove
              </Button>
            }
          />
        ))}
      </SettingsCard>
    </PageSection>
  )
}
