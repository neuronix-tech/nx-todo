import { useMoveSourceStore } from "@/features/duplicates/store/move-source-store"
import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useItemActions } from "@/features/integrations/queries/use-item-actions"
import { runItemAction } from "@/features/integrations/services/run-item-action"
import { useManyItemEntries } from "@/features/navigation/hooks/entries/use-many-item-entries"
import { useTaskTransactions } from "@/features/navigation/hooks/transactions/use-task-transactions"
import { useTaskValues } from "@/features/navigation/hooks/entries/use-task-values"
import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import { askTaskScope } from "@/features/navigation/utils/ask-task-scope"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { useOpenedTask } from "@/features/tasks/hooks/reading/use-opened-task"
import { taskCode } from "@/features/tasks/utils/task-code"
import { onlyTask } from "@/features/tasks/utils/only-task"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import type { Resource } from "@/types/bindings/resources"
import type { Task } from "@/types/bindings/tasks"

import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

const OPEN_TASK = "TA03"

function openableItems(task: Task | undefined): Resource[] {
  return (task?.resources ?? []).filter(({ endedAt }) => endedAt === null)
}

interface TaskEntriesOptions {
  tasks: Task[]
  onEnter: (scope: PaletteScope) => void
  onRun: (action: () => void) => void
}

export function useTaskEntries({
  tasks,
  onEnter,
  onRun,
}: TaskEntriesOptions): PaletteEntry[] {
  const transactions = useTaskTransactions()
  const opened = useOpenedTask()
  const values = useTaskValues(tasks)
  const actions = useItemActions()
  const { mutate: openResource } = useOpenResource()
  const openMove = useMoveSourceStore((state) => state.openMove)
  const { mutate: runItem } = useDesktopMutation(runItemAction)
  const [first] = tasks
  const only = tasks.length === 1 ? first : undefined
  const group = only
    ? `${taskCode(only)} ${only.title}`
    : countOf(tasks.length, "tasks")
  const manyItems = useManyItemEntries({ tasks, group, onEnter, onRun })
  if (!first) return []

  return [
    ...transactions
      .filter(
        ({ code }) =>
          code !== OPEN_TASK || (only !== undefined && only.id !== opened?.id)
      )
      .map((transaction) => ({
        id: `task ${transaction.code}`,
        group,
        icon: transaction.icon,
        title: transaction.title,
        code: transaction.code,
        shortcut: transaction.shortcut,
        context:
          !only && transaction.onlyOne ? "One task at a time" : undefined,
        select: () => {
          const { onlyOne } = transaction
          const ask = askTaskScope(transaction, tasks)
          if (ask) onEnter(ask)
          else
            onRun(() => {
              if (!onlyOne || onlyTask(tasks, onlyOne))
                transaction.runOn(tasks, "")
            })
        },
      })),
    ...manyItems,
    ...openableItems(only).flatMap((resource) => {
      const icon = <ResourceIcon provider={resource.provider} />
      const itemActions = actions.filter(
        ({ provider }) => provider === resource.provider && resource.externalId
      )
      return [
        {
          id: `open ${resource.id}`,
          group,
          icon,
          title: `Open ${resource.title}`,
          select: () => onRun(() => openResource(resource.id)),
        },
        ...(resource.isProperty
          ? []
          : [
              {
                id: `move ${resource.id}`,
                group,
                icon,
                title: `Move “${resource.title}” to another task`,
                keywords: "split separate source duplicate",
                code: "TA15",
                select: () => onRun(() => openMove(resource)),
              },
            ]),
        ...itemActions.map(({ provider, action }) => ({
          id: `item ${resource.id} ${action.key}`,
          group,
          icon,
          title: `${resource.title}: ${action.label}`,
          context: INTEGRATION_DETAILS[provider].label,
          code: action.code,
          select: () =>
            action.input === "nothing"
              ? onRun(() =>
                  runItem({
                    resourceId: resource.id,
                    key: action.key,
                    value: "",
                  })
                )
              : onEnter({ kind: "items", resources: [resource], action }),
        })),
      ]
    }),
    ...values.map((option) => ({
      id: `value ${option.field} ${option.value}`,
      group,
      icon: option.icon,
      title: option.label,
      context: option.field,
      isOnlyForSearch: true,
      select: () => onRun(option.run),
    })),
  ]
}
