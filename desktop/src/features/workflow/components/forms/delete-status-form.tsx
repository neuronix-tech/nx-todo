import { useState, type FormEvent } from "react"

import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { deleteStatus } from "@/features/workflow/services/delete-status"
import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { handleFormKeys } from "@/lib/keyboard/handle-form-keys"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import type { Status } from "@/types/bindings/workflow"

import { AppDialogFooter } from "@/components/dialogs/app-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Kbd } from "@/components/ui/kbd"
import { ReplacementStatusList } from "@/features/workflow/components/forms/replacement-status-list"

export function DeleteStatusForm({ status }: { status: Status }) {
  const { data: statuses = [] } = useStatuses()
  const closeDelete = useStatusDialogStore((state) => state.closeDelete)
  const [replacementId, setReplacementId] = useState(() => {
    const others = statuses.filter(({ id }) => id !== status.id)
    const same = others.find(({ category }) => category === status.category)
    return (same ?? others[0])?.id ?? ""
  })
  const replacement = statuses.find(({ id }) => id === replacementId)
  const changesFinished = isFinished(replacement) !== isFinished(status)
  const { mutate, isPending } = useDesktopMutation(
    () => deleteStatus(status.id, replacementId),
    { onSuccess: closeDelete }
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    mutate()
  }

  return (
    <form onKeyDown={handleFormKeys} onSubmit={handleSubmit}>
      <Field className="gap-1 px-4 py-2">
        <FieldLabel>Where should its tasks go?</FieldLabel>
        <ReplacementStatusList
          deletedId={status.id}
          value={replacementId}
          onChange={setReplacementId}
        />
        {changesFinished && (
          <FieldDescription>
            {isFinished(status)
              ? "Its tasks will be reopened."
              : "Its tasks will be finished."}
          </FieldDescription>
        )}
      </Field>
      <AppDialogFooter>
        <Button type="button" variant="ghost" onClick={closeDelete}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" isLoading={isPending}>
          Delete status
          <Kbd>⌘↵</Kbd>
        </Button>
      </AppDialogFooter>
    </form>
  )
}
