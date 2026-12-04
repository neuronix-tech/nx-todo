import { mergeTasks } from "@/features/duplicates/services/merge-tasks"
import { undoMerge } from "@/features/duplicates/services/undo-merge"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useConfirmStore } from "@/store/confirm/confirm-store"
import type { Task } from "@/types/bindings/tasks"

import { successToast } from "@/components/feedback/form-toast"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconFileText } from "@tabler/icons-react"

interface Merge {
  kept: Task
  joined: Task
}

export function useMergeTasks() {
  const confirm = useConfirmStore((state) => state.confirm)
  const undo = useShortcutLabel("undo")
  const remember = useUndoStore((state) => state.remember)
  const { mutate: merge } = useDesktopMutation(
    ({ kept, joined }: Merge) => mergeTasks(kept.id, joined.id),
    {
      onSuccess: (record, { kept }) => {
        const revert = () => undoMerge(record)
        remember({ title: kept.title, revert })
        successToast("Tasks merged.", kept.title, {
          label: "Undo",
          onClick: () => void revert(),
        })
      },
    }
  )

  return (kept: Task, joined: Task) =>
    confirm({
      title: `Merge “${joined.title}” into “${kept.title}”?`,
      description: `They become one task, and nothing changes in your apps. ${undo} undoes it.`,
      consequences: [
        {
          id: "text",
          icon: <IconFileText className="size-4 shrink-0" />,
          title: "Text, notes, subtasks and tags",
          text: "All of them are kept.",
        },
        ...joined.resources.map(({ id, provider, title }) => ({
          id,
          icon: <ResourceIcon provider={provider} />,
          title,
          text: "Becomes one of its sources.",
        })),
      ],
      confirmLabel: "Merge",
      variant: "default",
      onConfirm: () => merge({ kept, joined }),
    })
}
