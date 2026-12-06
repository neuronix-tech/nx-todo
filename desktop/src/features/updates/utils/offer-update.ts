import { UPDATE_TOAST_ID } from "@/features/updates/constants/update-toast-id"
import { updateNow } from "@/features/updates/utils/update-now"
import { useUpdateStore } from "@/features/updates/store/update-store"

import { toast } from "@/components/ui/toast"

export function offerUpdate(version: string) {
  const store = useUpdateStore.getState()
  store.offer(version)
  toast.add({
    id: UPDATE_TOAST_ID,
    type: "update",
    title: `nx-todo ${version} is ready.`,
    description:
      "The app restarts with the new version, and nothing you did is lost.",
    timeout: 0,
    actionProps: { children: "Update now", onClick: () => void updateNow() },
    onClose: () => useUpdateStore.getState().close(Date.now()),
  })
}
