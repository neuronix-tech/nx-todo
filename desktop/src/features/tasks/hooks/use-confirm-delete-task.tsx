import { whatStays } from "@/features/resources/utils/what-stays"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useDeleteTask } from "@/features/tasks/queries/use-delete-task"
import { countOf } from "@/lib/format/count-of"
import {
  useConfirmStore,
  type Consequence,
} from "@/store/confirm/confirm-store"
import type { Task } from "@/types/bindings/tasks"

import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconListCheck } from "@tabler/icons-react"

function listConsequences({ subtasks, resources }: Task): Consequence[] {
  const kept = resources.map(({ id, provider, title }) => ({
    id,
    icon: <ResourceIcon provider={provider} />,
    title,
    text: whatStays(provider),
  }))
  if (subtasks.length === 0) return kept
  const deleted = {
    id: "subtasks",
    icon: <IconListCheck className="size-4 shrink-0" />,
    title: countOf(subtasks.length, "subtasks"),
    text: "They will be deleted too.",
  }
  return [deleted, ...kept]
}

export function useConfirmDeleteTask() {
  const confirm = useConfirmStore((state) => state.confirm)
  const { mutate: remove } = useDeleteTask()
  const undo = useShortcutLabel("undo")

  return (task: Task, beforeDelete?: () => void) => {
    confirm({
      title: `Delete the task “${task.title}”?`,
      description: `You can undo this with ${undo}.`,
      consequences: listConsequences(task),
      confirmLabel: "Delete task",
      onConfirm: () => {
        beforeDelete?.()
        remove(task)
      },
    })
  }
}
