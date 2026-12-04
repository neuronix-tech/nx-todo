import { deleteView } from "@/features/views/services/delete-view"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useConfirmStore } from "@/store/confirm/confirm-store"
import type { SavedView } from "@/types/bindings/views"

export function useConfirmDeleteView() {
  const confirm = useConfirmStore((state) => state.confirm)
  const { mutate: remove } = useDesktopMutation(deleteView)

  return ({ id, name }: SavedView) =>
    confirm({
      title: `Delete “${name}”?`,
      description: "Only the saved filters are deleted. Its tasks stay.",
      confirmLabel: "Delete",
      onConfirm: () => remove(id),
    })
}
