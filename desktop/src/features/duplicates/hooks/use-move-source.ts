import { moveSource } from "@/features/duplicates/services/move-source"
import { undoMove } from "@/features/duplicates/services/undo-move"
import { useUndoStore } from "@/features/tasks/store/undo-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Resource } from "@/types/bindings/resources"

import { successToast } from "@/components/feedback/form-toast"

interface Move {
  source: Resource
  taskId: string | null
}

export function useMoveSource() {
  const remember = useUndoStore((state) => state.remember)

  return useDesktopMutation(
    ({ source, taskId }: Move) => moveSource(source.id, taskId),
    {
      onSuccess: (record, { source }) => {
        const revert = () => undoMove(record)
        remember({ title: source.title, revert })
        successToast("Moved to another task.", source.title, {
          label: "Undo",
          onClick: () => void revert(),
        })
      },
    }
  )
}
