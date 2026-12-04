import { useUndoStore, type UndoEntry } from "@/features/tasks/store/undo-store"

import { errorToast, successToast } from "@/components/feedback/form-toast"

export function offerUndo(message: string, entry: UndoEntry) {
  const { remember, forget } = useUndoStore.getState()

  function undo() {
    forget(entry)
    entry.revert().catch(() => {
      errorToast("This change can't be undone anymore.", entry.title)
    })
  }

  remember(entry)
  successToast(message, entry.title, { label: "Undo", onClick: undo })
}
