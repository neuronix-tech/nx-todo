import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { DeleteStatusForm } from "@/features/workflow/components/forms/delete-status-form"

export function DeleteStatusDialog() {
  const { deleting, closeDelete } = useStatusDialogStore()
  const status = useLastPresent(deleting)

  return (
    <AppDialog
      isOpen={deleting !== null}
      onOpenChange={closeDelete}
      title={`Delete the status “${status?.name}”?`}
      size="sm"
    >
      {status && <DeleteStatusForm key={status.id} status={status} />}
    </AppDialog>
  )
}
