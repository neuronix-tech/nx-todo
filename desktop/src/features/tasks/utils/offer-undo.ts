import { useUndoStore, type UndoEntry } from "@/features/tasks/store/undo-store"
import { revertEntry } from "@/features/tasks/utils/revert-entry"

import { successToast } from "@/components/feedback/form-toast"

export function offerUndo(message: string, entry: UndoEntry) {
  useUndoStore.getState().remember(entry)
  successToast(message, entry.title, {
    label: "Undo",
    onClick: () => void revertEntry(entry, "undo"),
  })
}
