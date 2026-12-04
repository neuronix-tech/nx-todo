import { deleteAutomation } from "@/features/automations/services/delete-automation"
import { useAutomationDialogStore } from "@/features/automations/store/automation-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { successToast } from "@/components/feedback/form-toast"

export function DeleteAutomationDialog() {
  const { deleting, closeDelete } = useAutomationDialogStore()
  const automation = useLastPresent(deleting)
  const { mutate } = useDesktopMutation(deleteAutomation, {
    onSuccess: () => {
      successToast("Automation deleted.")
      closeDelete()
    },
  })

  return (
    <ConfirmDialog
      isOpen={deleting !== null}
      onOpenChange={closeDelete}
      title={`Delete “${automation?.name}”?`}
      description="It stops running and its history is deleted."
      confirmLabel="Delete"
      onConfirm={() => automation && mutate(automation.id)}
    />
  )
}
