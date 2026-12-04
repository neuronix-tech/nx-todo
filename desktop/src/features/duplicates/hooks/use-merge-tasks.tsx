import { mergeTasks } from "@/features/duplicates/services/merge-tasks"
import { undoMerge } from "@/features/duplicates/services/undo-merge"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { offerUndo } from "@/features/tasks/utils/offer-undo"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useConfirmStore } from "@/store/confirm/confirm-store"
import type { Task } from "@/types/bindings/tasks"

import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconFileText } from "@tabler/icons-react"

interface Merge {
  kept: Task
  joined: Task
}

export function useMergeTasks() {
  const confirm = useConfirmStore((state) => state.confirm)
  const undo = useShortcutLabel("undo")
  const { mutate: merge } = useDesktopMutation(
    ({ kept, joined }: Merge) => mergeTasks(kept.id, joined.id),
    {
      onSuccess: (record, { kept }) => {
        offerUndo("Tasks merged.", {
          title: kept.title,
          revert: () => undoMerge(record),
        })
      },
    }
  )

  return (kept: Task, joined: Task) =>
    confirm({
      title: `Merge “${joined.title}” into “${kept.title}”?`,
      description: `They will become one task. You can undo this with ${undo}.`,
      consequences: [
        {
          id: "text",
          icon: <IconFileText className="size-4 shrink-0" />,
          title: "Text, notes, subtasks and tags",
          text: "Nothing will be lost.",
        },
        ...joined.resources.map(({ id, provider, title }) => ({
          id,
          icon: <ResourceIcon provider={provider} />,
          title,
          text: "It will be linked to the merged task.",
        })),
      ],
      confirmLabel: "Merge tasks",
      variant: "default",
      onConfirm: () => merge({ kept, joined }),
    })
}
