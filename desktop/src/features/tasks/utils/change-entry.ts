import { undoTaskChange } from "@/features/tasks/services/undo-task-change"
import type { UndoEntry } from "@/features/tasks/store/undo-store"
import type { ChangeRecord } from "@/types/bindings/tasks"

export function changeEntry(
  title: string,
  record: Promise<ChangeRecord> | ChangeRecord
): UndoEntry {
  return {
    title,
    revert: async () => changeEntry(title, await undoTaskChange(await record)),
  }
}
