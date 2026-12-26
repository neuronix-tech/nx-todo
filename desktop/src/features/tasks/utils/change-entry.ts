import { undoTaskChange } from "@/features/tasks/services/undo-task-change"
import { usePlaceMarkStore } from "@/features/tasks/store/place-mark-store"
import type { UndoEntry } from "@/features/tasks/store/undo-store"
import type { ChangeRecord } from "@/types/bindings/tasks"

export function changeEntry(
  title: string,
  record: Promise<ChangeRecord> | ChangeRecord
): UndoEntry {
  return {
    title,
    revert: async () => {
      const reverted = await undoTaskChange(await record)
      usePlaceMarkStore
        .getState()
        .mark(reverted.previous.map(({ taskId }) => taskId))
      return changeEntry(title, reverted)
    },
  }
}
