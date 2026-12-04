import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { externalStatusLabel } from "@/features/integrations/utils/external-status-label"
import { countOf } from "@/lib/format/count-of"
import type {
  IntegrationOverview,
  NewItem,
  SkippedStatus,
} from "@/types/bindings/integrations"
import type { Status } from "@/types/bindings/workflow"

interface SyncFact {
  label: string
  value: string
}

function describeAdded(
  integration: IntegrationOverview,
  items: NewItem[],
  statuses: Status[]
): string {
  const created = items.filter((item) => item.joins === null)
  const byStatus = statuses
    .map(({ id, name }) => ({
      name,
      count: created.filter((item) => item.statusId === id).length,
    }))
    .filter(({ count }) => count > 0)
    .map(({ name, count }) => `${count} in ${name}`)
  const { itemsLabel } = INTEGRATION_DETAILS[integration.provider]
  if (created.length === 0) return "Nothing new"
  return `${countOf(created.length, itemsLabel)}: ${byStatus.join(", ")}`
}

function describeSkipped(
  { mappings }: IntegrationOverview,
  skipped: SkippedStatus[]
): string {
  return skipped
    .map(({ status, count }) => {
      const mapping = mappings.find(
        ({ externalStatus }) => externalStatus === status
      )
      return `${count} in ${mapping?.label || externalStatusLabel(status)}`
    })
    .join(", ")
}

export function describeSync(
  integration: IntegrationOverview,
  items: NewItem[],
  skipped: SkippedStatus[],
  statuses: Status[]
): SyncFact[] {
  const { label, settings } = INTEGRATION_DETAILS[integration.provider]
  const push = settings.find(({ key }) => key === "pushStatus")
  const joined = items.filter((item) => item.joins !== null)
  const facts = [
    { label: "Adds", value: describeAdded(integration, items, statuses) },
    {
      label: "Attaches",
      value:
        joined.length > 0 ? `${joined.length} to tasks you already have` : "",
    },
    { label: "Leaves out", value: describeSkipped(integration, skipped) },
    {
      label: `Changes in ${label}`,
      value:
        push && integration.settings.pushStatus
          ? `None now. Later: ${push.hint}`
          : "None",
    },
  ]
  return facts.filter(({ value }) => value !== "")
}
