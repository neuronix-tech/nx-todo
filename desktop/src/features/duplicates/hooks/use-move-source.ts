import { moveSource } from "@/features/duplicates/services/move-source"
import { moveEntry } from "@/features/duplicates/utils/move-entry"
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
      onSuccess: (record, { source, taskId }) => {
        offerUndo("Moved to another task.", moveEntry(source, taskId, record))
      },
    }
  )
}
