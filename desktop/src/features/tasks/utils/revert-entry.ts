import { useUndoStore, type UndoEntry } from "@/features/tasks/store/undo-store"
import type { UndoDirection } from "@/features/tasks/types/undo-direction"

import { errorToast } from "@/components/feedback/form-toast"

const OPPOSITE: Record<UndoDirection, UndoDirection> = {
  undo: "redo",
  redo: "undo",
}

const FAILED: Record<UndoDirection, string> = {
  undo: "This change can't be undone anymore.",
  redo: "This change can't be redone anymore.",
}

let queue: Promise<unknown> = Promise.resolve()

async function revert(entry: UndoEntry, direction: UndoDirection) {
  const { forget, keep } = useUndoStore.getState()
  forget(entry)
  try {
    const next = await entry.revert()
    if (next) keep(next, OPPOSITE[direction])
    return true
  } catch {
    errorToast(FAILED[direction], entry.title)
    return false
  }
}

export function revertEntry(
  entry: UndoEntry,
  direction: UndoDirection
): Promise<boolean> {
  const running = queue.then(() => revert(entry, direction))
  queue = running
  return running
}
