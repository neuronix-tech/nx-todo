import type { QueryClient } from "@tanstack/react-query"

import { undoTaskChange } from "@/features/tasks/services/undo-task-change"
import type { UndoEntry } from "@/features/tasks/store/undo-store"
import { markRestoredTasks } from "@/features/tasks/utils/mark-restored-tasks"
import type { ChangeRecord } from "@/types/bindings/tasks"

export function changeEntry(
  queryClient: QueryClient,
  title: string,
  record: Promise<ChangeRecord> | ChangeRecord
): UndoEntry {
  return {
    title,
    revert: async () => {
      const reverted = await undoTaskChange(await record)
      void markRestoredTasks(
        queryClient,
        reverted.previous.map(({ taskId }) => taskId)
      )
      return changeEntry(queryClient, title, reverted)
    },
  }
}
