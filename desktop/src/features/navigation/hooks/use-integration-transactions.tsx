import { useQueries } from "@tanstack/react-query"

import { JOINING_RULES } from "@/features/duplicates/constants/joining-rules"
import { setJoiningRule } from "@/features/duplicates/services/set-joining-rule"
import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useSetIntegrationEnabled } from "@/features/integrations/hooks/use-set-integration-enabled"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { addedGroupsQuery } from "@/features/integrations/queries/use-added-groups"
import { chooseGroups } from "@/features/integrations/services/choose-groups"
import { getNewItems } from "@/features/integrations/services/get-new-items"
import { addNewItems } from "@/features/integrations/services/add-new-items"
import { useRemoveImported } from "@/features/integrations/hooks/use-remove-imported"
import { useSyncAll } from "@/features/integrations/hooks/use-sync-all"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import type { JoiningRule } from "@/types/bindings/duplicates"
import type { ItemGroup, Provider } from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconArrowMerge, IconRefresh } from "@tabler/icons-react"

const EVERYTHING = "everything"
const FRESH_MS = 60_000

export function useIntegrationTransactions(): GlobalTransaction[] {
  const { data: integrations = [] } = useIntegrations()
  const syncAll = useSyncAll()
  const { setEnabled } = useSetIntegrationEnabled()
  const { mutate: add } = useDesktopMutation(
    ({ provider, groups }: { provider: Provider; groups: string[] }) =>
      addNewItems(provider, groups),
    {
      onSuccess: (count) =>
        successToast(`${countOf(count, "items")} imported.`),
    }
  )
  const { mutate: addGroup } = useDesktopMutation(
    async ({ provider, group }: { provider: Provider; group: ItemGroup }) => {
      await chooseGroups(provider, [group.source], true)
      return addNewItems(provider, [group.id])
    },
    {
      onSuccess: (count, { group }) =>
        successToast(
          `${group.name} was added.`,
          `${countOf(count, "items")} imported.`
        ),
    }
  )
  const { mutate: addGroups } = useDesktopMutation(
    async ({
      provider,
      groups,
    }: {
      provider: Provider
      groups: ItemGroup[]
    }) => {
      await chooseGroups(
        provider,
        groups.map(({ source }) => source),
        true
      )
      return addNewItems(
        provider,
        groups.map(({ id }) => id)
      )
    },
    {
      onSuccess: (count) =>
        successToast(`${countOf(count, "items")} imported.`),
    }
  )
  const { data: preferences } = usePreferences()
  const { mutate: setRule } = useDesktopMutation(
    ({ rule, isEnabled }: { rule: JoiningRule; isEnabled: boolean }) =>
      setJoiningRule(rule, isEnabled)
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
      title: "Sync your apps",
      keywords: "check changes refresh reload all apps now",
      area: "Integrations",
      icon: <IconRefresh />,
      shortcut: "syncAll",
      run: () => void syncAll(),
    },
    ...JOINING_RULES.map(({ rule, code, label }) => {
      const isEnabled = preferences?.joiningRules.includes(rule) ?? true
      return {
        code,
        title: `Turn ${isEnabled ? "off" : "on"} “${label}”`,
        area: "Duplicates",
        icon: <IconArrowMerge />,
        run: () => setRule({ rule, isEnabled: !isEnabled }),
      }
    }),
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
          title: `Import ${countOf(newItems, `new ${itemsLabel}`)} from ${label}`,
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
        title: `Import a ${groupLabel} from ${label}`,
        area: "Integrations",
        keywords: "choose sync import",
        icon: <ResourceIcon provider={provider} />,
        ask: {
          placeholder: `Choose a ${groupLabel}...`,
          options: groups
            .filter(({ id }) => !chosenGroups.includes(id))
            .map(({ id, name }) => ({ value: id, label: name })),
        },
        run: (id: string) => {
          const group = groups.find((one) => one.id === id)
          if (group) addGroup({ provider, group })
        },
      }
    }),
    ...connected.flatMap(({ provider, chosenGroups }, index) => {
      const { label, codePrefix, groupsLabel } = INTEGRATION_DETAILS[provider]
      const groups = (available[index]?.data?.groups ?? []).filter(
        ({ id }) => !chosenGroups.includes(id)
      )
      if (groups.length === 0) return []
      return {
        code: `${codePrefix}12`,
        title: `Import all ${groupsLabel} from ${label}`,
        area: "Integrations",
        keywords: "choose every select all sync import",
        icon: <ResourceIcon provider={provider} />,
        run: () => addGroups({ provider, groups }),
      }
    }),
    ...apps.map(({ provider }, index) => {
      const { label, codePrefix } = INTEGRATION_DETAILS[provider]
      const groups = added[index]?.data ?? []
      return {
        code: `${codePrefix}09`,
        title: `Delete tasks imported from ${label}`,
        area: "Integrations",
        icon: <ResourceIcon provider={provider} />,
        ask: {
          placeholder: "Choose which tasks to delete...",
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
