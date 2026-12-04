import { useAutomationDialogStore } from "@/features/automations/store/automation-dialog-store"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { AutomationForm } from "@/features/automations/components/forms/automation-form"

export function AutomationDialog() {
  const { isFormOpen, editing, closeForm } = useAutomationDialogStore()

  return (
    <AppDialog
      isOpen={isFormOpen}
      onOpenChange={closeForm}
      title={editing ? "Edit automation" : "New automation"}
      size="lg"
    >
      <AutomationForm automation={editing} />
    </AppDialog>
  )
}
