import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useRunItemActions } from "@/features/integrations/hooks/use-run-item-actions"
import { useItemActions } from "@/features/integrations/queries/use-item-actions"
import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import { groupItemActions } from "@/features/navigation/utils/group-item-actions"
import { countOf } from "@/lib/format/count-of"
import type { Task } from "@/types/bindings/tasks"

import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

interface ManyItemEntriesOptions {
  tasks: Task[]
  group: string
  onEnter: (scope: PaletteScope) => void
  onRun: (action: () => void) => void
}

export function useManyItemEntries({
  tasks,
  group,
  onEnter,
  onRun,
}: ManyItemEntriesOptions): PaletteEntry[] {
  const actions = useItemActions()
  const { mutate: runActions } = useRunItemActions()
  if (tasks.length < 2) return []

  return groupItemActions(tasks, actions).map(
    ({ provider, action, resources }) => ({
      id: `items ${provider} ${action.key}`,
      group,
      icon: <ResourceIcon provider={provider} />,
      title: `${INTEGRATION_DETAILS[provider].label}: ${action.label}`,
      context: countOf(resources.length, "items"),
      code: action.code,
      select: () =>
        action.input === "nothing"
          ? onRun(() => runActions({ resources, action, value: "" }))
          : onEnter({ kind: "items", resources, action }),
    })
  )
}
