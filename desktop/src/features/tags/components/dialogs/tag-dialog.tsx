import { useTagDialogStore } from "@/features/tags/store/tag-dialog-store"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { TagForm } from "@/features/tags/components/forms/tag-form"

export function TagDialog() {
  const { isOpen, editing, close } = useTagDialogStore()

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={close}
      title={editing ? "Edit tag" : "New tag"}
      size="sm"
    >
      <TagForm key={editing?.id ?? "new"} tag={editing} />
    </AppDialog>
  )
}
