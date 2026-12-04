import { whatStays } from "@/features/resources/utils/what-stays"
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
    text: "Deleted with the task.",
  }
  return [deleted, ...kept]
}

export function useConfirmDeleteTask() {
  const confirm = useConfirmStore((state) => state.confirm)
  const { mutate: remove } = useDeleteTask()

  return (task: Task, beforeDelete?: () => void) => {
    const isFollowing = task.resources.some(({ externalId }) => externalId)
    confirm({
      title: `Delete “${task.title}”?`,
      description: isFollowing
        ? "You can undo it until nx-todo closes. Your apps do not add it again by themselves."
        : "You can undo it until nx-todo closes.",
      consequences: listConsequences(task),
      confirmLabel: "Delete",
      onConfirm: () => {
        beforeDelete?.()
        remove(task)
      },
    })
  }
}
