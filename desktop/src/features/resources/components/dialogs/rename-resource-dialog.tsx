import { renameResource } from "@/features/resources/services/rename-resource"
import { useRenameResourceStore } from "@/features/resources/store/rename-resource-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { NameDialog } from "@/components/dialogs/name-dialog"

export function RenameResourceDialog() {
  const resource = useRenameResourceStore((state) => state.resource)
  const closeRename = useRenameResourceStore((state) => state.closeRename)
  const shown = useLastPresent(resource)
  const { mutate, isPending } = useDesktopMutation(
    (title: string) => renameResource(shown?.id ?? "", title),
    { onSuccess: closeRename }
  )

  return (
    <NameDialog
      isOpen={resource !== null}
      onOpenChange={closeRename}
      title="Rename link"
      initialName={shown?.title ?? ""}
      isPending={isPending}
      onSave={mutate}
    />
  )
}
