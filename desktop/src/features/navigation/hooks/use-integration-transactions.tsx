import { useQueries } from "@tanstack/react-query"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useSetIntegrationEnabled } from "@/features/integrations/hooks/use-set-integration-enabled"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { addedGroupsQuery } from "@/features/integrations/queries/use-added-groups"
import { chooseGroup } from "@/features/integrations/services/choose-group"
import { getNewItems } from "@/features/integrations/services/get-new-items"
import { addNewItems } from "@/features/integrations/services/add-new-items"
import { useRemoveImported } from "@/features/integrations/hooks/use-remove-imported"
import { syncNow } from "@/features/integrations/services/sync-now"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import type { Provider } from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconRefresh } from "@tabler/icons-react"

const EVERYTHING = "everything"
const FRESH_MS = 60_000

export function useIntegrationTransactions(): GlobalTransaction[] {
  const { data: integrations = [] } = useIntegrations()
  const { mutate: sync } = useDesktopMutation(syncNow)
  const { setEnabled } = useSetIntegrationEnabled()
  const { mutate: add } = useDesktopMutation(
    ({ provider, groups }: { provider: Provider; groups: string[] }) =>
      addNewItems(provider, groups),
    {
      onSuccess: (count) => successToast(`${countOf(count, "items")} added.`),
    }
  )
  const { mutate: addGroup } = useDesktopMutation(
    async ({ provider, group }: { provider: Provider; group: string }) => {
      await chooseGroup(provider, group, true)
      return addNewItems(provider, [group])
    },
    {
      onSuccess: (count, { group }) =>
        successToast(`${group} chosen.`, `${countOf(count, "items")} added.`),
    }
  )
  const { askToRemove } = useRemoveImported()
  const apps = integrations.filter(({ isBuiltIn }) => !isBuiltIn)
  const connected = apps.filter(({ isEnabled }) => isEnabled)
  const added = useQueries({
    queries: apps.map(({ provider }) => addedGroupsQuery(provider)),
  })
  const available = useQueries({
    queries: connected.map(({ provider }) => ({
      queryKey: ["external", "groups", provider],
      queryFn: () => getNewItems(provider),
      staleTime: FRESH_MS,
    })),
  })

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
    ...connected
      .filter(({ newItems }) => newItems > 0)
      .map(({ provider, newItems, chosenGroups }) => {
        const { label, codePrefix, itemsLabel } = INTEGRATION_DETAILS[provider]
        return {
          code: `${codePrefix}03`,
          title: `Add ${countOf(newItems, `new ${itemsLabel}`)} from ${label}`,
          area: "Integrations",
          keywords: "sync now import",
          icon: <ResourceIcon provider={provider} />,
          run: () => add({ provider, groups: chosenGroups }),
        }
      }),
    ...connected.map(({ provider, chosenGroups }, index) => {
      const { label, codePrefix, groupLabel } = INTEGRATION_DETAILS[provider]
      const groups = available[index]?.data?.groups ?? []
      return {
        code: `${codePrefix}10`,
        title: `Add a ${groupLabel} from ${label}`,
        area: "Integrations",
        keywords: "choose sync import",
        icon: <ResourceIcon provider={provider} />,
        ask: {
          placeholder: `Choose a ${groupLabel}...`,
          options: groups
            .filter(({ id }) => !chosenGroups.includes(id))
            .map(({ id, name }) => ({ value: id, label: name })),
        },
        run: (group: string) => addGroup({ provider, group }),
      }
    }),
    ...apps.map(({ provider }, index) => {
      const { label, codePrefix } = INTEGRATION_DETAILS[provider]
      const groups = added[index]?.data ?? []
      return {
        code: `${codePrefix}09`,
        title: `Remove unchanged tasks from ${label}`,
        area: "Integrations",
        icon: <ResourceIcon provider={provider} />,
        ask: {
          placeholder: "Choose what to remove...",
          options: [
            { value: EVERYTHING, label: `Everything from ${label}` },
            ...groups.map(({ id, tasks }) => ({
              value: id,
              label: `${id} (${countOf(tasks, "tasks")})`,
            })),
          ],
        },
        run: (group: string) =>
          askToRemove({ provider, group: group === EVERYTHING ? null : group }),
      }
    }),
  ]
}
