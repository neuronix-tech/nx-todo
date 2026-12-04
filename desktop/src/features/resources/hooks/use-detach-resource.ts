import { deleteResource } from "@/features/resources/services/delete-resource"
import { whatStays } from "@/features/resources/utils/what-stays"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useConfirmStore } from "@/store/confirm/confirm-store"
import type { Resource } from "@/types/bindings/resources"

export function useDetachResource() {
  const confirm = useConfirmStore((state) => state.confirm)
  const { mutate: detach } = useDesktopMutation(deleteResource)

  return (resource: Resource) => {
    const { id, title, provider, externalId } = resource
    const kept = whatStays(provider)
    confirm({
      title: `Remove “${title}” from this task?`,
      description: externalId
        ? `${kept} This task will no longer show its changes.`
        : kept,
      confirmLabel: "Remove from task",
      onConfirm: () => detach(id),
    })
  }
}
