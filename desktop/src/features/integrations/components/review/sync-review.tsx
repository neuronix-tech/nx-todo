import { useState } from "react"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useImportItems } from "@/features/integrations/hooks/use-import-items"
import { useNewItems } from "@/features/integrations/queries/use-new-items"
import { describeSync } from "@/features/integrations/utils/describe-sync"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { useCommandEnter } from "@/hooks/dom/use-command-enter"
import { countOf } from "@/lib/format/count-of"
import type { IntegrationOverview } from "@/types/bindings/integrations"

import { PageSection } from "@/components/layout/page-section"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Spinner } from "@/components/ui/spinner"
import { GroupChoices } from "@/features/integrations/components/review/group-choices"

export function SyncReview({
  integration,
}: {
  integration: IntegrationOverview
}) {
  const { provider, chosenGroups } = integration
  const { label, itemsLabel, groupsLabel } = INTEGRATION_DETAILS[provider]
  const { data, error, isPlaceholderData, refetch } = useNewItems(integration)
  const { data: statuses = [] } = useStatuses()
  const { mutate: add, isPending } = useImportItems(provider)
  const [leftOut, setLeftOut] = useState(new Set<string>())

  const chosen = (data?.items ?? []).filter(
    ({ group, externalId }) =>
      chosenGroups.includes(group) && !leftOut.has(externalId)
  )
  const canAdd = chosen.length > 0 && !isPending && !isPlaceholderData

  function handleAdd() {
    if (canAdd) add(chosen.map((item) => item.externalId))
  }

  useCommandEnter(handleAdd)

  return (
    <PageSection
      title="Sync now"
      description={`Choose which ${groupsLabel} to import from ${label}. Nothing is imported until you click the button.`}
      actions={
        chosen.length > 0 && (
          <Button disabled={!canAdd} onClick={handleAdd}>
            {isPending && <Spinner />}
            Import {countOf(chosen.length, itemsLabel)}
            <Kbd>⌘↵</Kbd>
          </Button>
        )
      }
    >
      <div className="overflow-hidden rounded-lg border bg-card text-xs/relaxed">
        {error && (
          <div className="flex items-center justify-between gap-6 px-5 py-4">
            {error.message}
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        )}
        {!error && !data && (
          <p className="flex items-center gap-2 px-5 py-4 text-muted-foreground">
            <Spinner />
            Reading your {itemsLabel}...
          </p>
        )}
        {!error && data && (
          <>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 px-5 py-4">
              {describeSync(integration, data, chosen, statuses).map((fact) => (
                <div key={fact.label} className="contents">
                  <dt className="text-muted-foreground">{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
            {data.groups.length > 0 && (
              <GroupChoices
                integration={integration}
                news={data}
                leftOut={leftOut}
                onChange={setLeftOut}
              />
            )}
          </>
        )}
      </div>
    </PageSection>
  )
}
