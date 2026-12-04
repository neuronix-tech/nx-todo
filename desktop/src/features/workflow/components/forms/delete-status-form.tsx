import { useState, type FormEvent } from "react"

import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { deleteStatus } from "@/features/workflow/services/delete-status"
import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Status } from "@/types/bindings/workflow"

import { AppDialogFooter } from "@/components/dialogs/app-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { StatusPicker } from "@/features/workflow/components/selectors/status-picker"

export function DeleteStatusForm({ status }: { status: Status }) {
  const { data: statuses = [] } = useStatuses()
  const closeDelete = useStatusDialogStore((state) => state.closeDelete)
  const [replacementId, setReplacementId] = useState(
    () => statuses.find((current) => current.id !== status.id)?.id ?? ""
  )
  const { mutate, isPending } = useDesktopMutation(
    () => deleteStatus(status.id, replacementId),
    { onSuccess: closeDelete }
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutate()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field className="gap-1 px-4 py-2">
        <FieldLabel>Where should its tasks go?</FieldLabel>
        <StatusPicker value={replacementId} onChange={setReplacementId} />
      </Field>
      <AppDialogFooter>
        <Button type="button" variant="ghost" onClick={closeDelete}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" isLoading={isPending}>
          Delete status
        </Button>
      </AppDialogFooter>
    </form>
  )
}
