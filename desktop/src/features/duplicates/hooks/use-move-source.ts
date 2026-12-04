import { moveSource } from "@/features/duplicates/services/move-source"
import { undoMove } from "@/features/duplicates/services/undo-move"
import { offerUndo } from "@/features/tasks/utils/offer-undo"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Resource } from "@/types/bindings/resources"

interface Move {
  source: Resource
  taskId: string | null
}

export function useMoveSource() {
  return useDesktopMutation(
    ({ source, taskId }: Move) => moveSource(source.id, taskId),
    {
      onSuccess: (record, { source }) => {
        offerUndo("Moved to another task.", {
          title: source.title,
          revert: () => undoMove(record),
        })
      },
    }
  )
}
