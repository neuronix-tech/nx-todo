import type { UndoEntry } from "@/features/tasks/store/undo-store"

export function pairedEntry(
  title: string,
  undo: () => Promise<unknown>,
  redo: () => Promise<unknown>
): UndoEntry {
  return {
    title,
    revert: async () => {
      await undo()
      return pairedEntry(title, redo, undo)
    },
  }
}
