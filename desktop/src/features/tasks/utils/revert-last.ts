import { useUndoStore } from "@/features/tasks/store/undo-store"
import type { UndoDirection } from "@/features/tasks/types/undo-direction"
import { revertEntry } from "@/features/tasks/utils/revert-entry"

import { successToast } from "@/components/feedback/form-toast"

const DONE: Record<UndoDirection, string> = {
  undo: "The change was undone.",
  redo: "The change was redone.",
}

export async function revertLast(direction: UndoDirection) {
  const entry = useUndoStore.getState().takeLast(direction)
  if (!entry) return
  if (await revertEntry(entry, direction)) {
    successToast(DONE[direction], entry.title)
  }
}
