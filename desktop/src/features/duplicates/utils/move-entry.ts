import { moveSource } from "@/features/duplicates/services/move-source"
import { undoMove } from "@/features/duplicates/services/undo-move"
import type { UndoEntry } from "@/features/tasks/store/undo-store"
import type { MoveRecord } from "@/types/bindings/duplicates"
import type { Resource } from "@/types/bindings/resources"

export function moveEntry(
  source: Resource,
  taskId: string | null,
  record: MoveRecord
): UndoEntry {
  return {
    title: source.title,
    revert: async () => {
      await undoMove(record)
      return {
        title: source.title,
        revert: async () =>
          moveEntry(source, taskId, await moveSource(source.id, taskId)),
      }
    },
  }
}
