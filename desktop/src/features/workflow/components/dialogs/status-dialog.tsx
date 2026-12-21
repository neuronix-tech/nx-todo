import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { StatusForm } from "@/features/workflow/components/forms/status-form"

export function StatusDialog() {
  const { isFormOpen, editing, category, closeForm } = useStatusDialogStore()

  return (
    <AppDialog
      isOpen={isFormOpen}
      onOpenChange={closeForm}
      title={editing ? "Edit status" : "New status"}
      size="sm"
    >
      <StatusForm status={editing} category={category} />
    </AppDialog>
  )
}
