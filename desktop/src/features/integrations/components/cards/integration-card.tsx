import { Link } from "react-router"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { formatRelativeTime } from "@/lib/format/dates"
import { countOf } from "@/lib/format/count-of"
import type { IntegrationOverview } from "@/types/bindings/integrations"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TruncatedText } from "@/components/data-display/truncated-text"
import { Button } from "@/components/ui/button"
import { IntegrationSwitch } from "@/features/integrations/components/settings/integration-switch"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

function syncLabel(integration: IntegrationOverview): string {
  if (!integration.isEnabled) return "Not connected"
  if (integration.isBuiltIn) return "Ready"
  if (integration.lastError) return integration.lastError
  if (!integration.lastSyncedAt) return "Syncing..."
  if (integration.newItems > 0)
    return `${countOf(integration.newItems, "new items")} to review`
  return `Synced ${formatRelativeTime(integration.lastSyncedAt)}`
}

function syncTone(integration: IntegrationOverview): string {
  if (!integration.isEnabled) return "zinc"
  return integration.lastError ? "red" : "emerald"
}

export function IntegrationCard({
  integration,
}: {
  integration: IntegrationOverview
}) {
  const detail = INTEGRATION_DETAILS[integration.provider]

  return (
    <article className="flex flex-col gap-4 rounded-lg border bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
          <ResourceIcon provider={integration.provider} className="size-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-sm font-medium">{detail.label}</h3>
          <p className="text-xs/relaxed text-muted-foreground">
            {detail.description}
          </p>
        </div>
        <IntegrationSwitch integration={integration} />
      </div>
      <div className="mt-auto flex h-7 items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="flex min-w-0 items-center gap-2">
          <ToneDot color={syncTone(integration)} />
          <TruncatedText text={syncLabel(integration)} />
        </span>
        {integration.isEnabled && !integration.isBuiltIn && (
          <Button
            variant="outline"
            size="sm"
            render={<Link to={`/integrations/${integration.provider}`} />}
            nativeButton={false}
          >
            {integration.newItems > 0 ? "Review" : "Configure"}
          </Button>
        )}
      </div>
    </article>
  )
}
