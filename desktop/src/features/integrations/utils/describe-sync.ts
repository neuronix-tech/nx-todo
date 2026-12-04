import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { externalStatusLabel } from "@/features/integrations/utils/external-status-label"
import { countOf } from "@/lib/format/count-of"
import type {
  IntegrationOverview,
  NewItem,
  NewItems,
} from "@/types/bindings/integrations"
import type { Status } from "@/types/bindings/workflow"

interface SyncFact {
  label: string
  value: string
}

function describeAdded(
  { provider, chosenGroups }: IntegrationOverview,
  created: NewItem[],
  statuses: Status[]
): string {
  const { itemsLabel, groupsLabel } = INTEGRATION_DETAILS[provider]
  if (chosenGroups.length === 0) {
    return `Nothing yet. Choose the ${groupsLabel} you want below.`
  }
  if (created.length === 0) return "Nothing new"
  const byStatus = statuses
    .map(({ id, name }) => ({
      name,
      count: created.filter((item) => item.statusId === id).length,
    }))
    .filter(({ count }) => count > 0)
    .map(({ name, count }) => `${count} in ${name}`)
  return `${countOf(created.length, itemsLabel)}: ${byStatus.join(", ")}`
}

function describeProjects(
  { settings }: IntegrationOverview,
  created: NewItem[],
  { groups }: NewItems
): string {
  if (!settings.assignProject) return ""
  return groups
    .filter(
      ({ id, createsProject }) =>
        createsProject && created.some(({ group }) => group === id)
    )
    .map(({ name }) => name)
    .join(", ")
}

function describeSkipped(
  { mappings, chosenGroups }: IntegrationOverview,
  { skipped }: NewItems
): string {
  const counts = new Map<string, number>()
  for (const { group, status } of skipped) {
    if (!chosenGroups.includes(group)) continue
    counts.set(status, (counts.get(status) ?? 0) + 1)
  }
  return [...counts]
    .map(([status, count]) => {
      const mapping = mappings.find(
        ({ externalStatus }) => externalStatus === status
      )
      return `${count} in ${mapping?.label || externalStatusLabel(status)}`
    })
    .join(", ")
}

export function describeSync(
  integration: IntegrationOverview,
  news: NewItems,
  items: NewItem[],
  statuses: Status[]
): SyncFact[] {
  const { label, settings, itemsLabel } =
    INTEGRATION_DETAILS[integration.provider]
  const push = settings.find(({ key }) => key === "pushStatus")
  const created = items.filter((item) => item.joins === null)
  const joined = items.length - created.length
  const facts = [
    {
      label: "To import",
      value: describeAdded(integration, created, statuses),
    },
    {
      label: "Projects to create",
      value: describeProjects(integration, created, news),
    },
    {
      label: "To link",
      value: joined > 0 ? `${joined} to tasks you already have` : "",
    },
    {
      label: "Already imported",
      value: news.here.length > 0 ? countOf(news.here.length, itemsLabel) : "",
    },
    { label: "Not imported", value: describeSkipped(integration, news) },
    {
      label: `Changes in ${label}`,
      value:
        push && integration.settings.pushStatus
          ? `Nothing changes now. ${push.hint}`
          : "Nothing changes",
    },
  ]
  return facts.filter(({ value }) => value !== "")
}
