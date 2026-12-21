import { mergeTasks } from "@/features/duplicates/services/merge-tasks"
import { undoMerge } from "@/features/duplicates/services/undo-merge"
import type { UndoEntry } from "@/features/tasks/store/undo-store"
import type { MergeRecord } from "@/types/bindings/duplicates"
import type { Task } from "@/types/bindings/tasks"

export function mergeEntry(
  kept: Task,
  joined: Task,
  record: MergeRecord
): UndoEntry {
  return {
    title: kept.title,
    revert: async () => {
      await undoMerge(record)
      return {
        title: kept.title,
        revert: async () =>
          mergeEntry(kept, joined, await mergeTasks(kept.id, joined.id)),
      }
    },
  }
}
