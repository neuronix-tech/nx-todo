import { UPDATE_TOAST_ID } from "@/features/updates/constants/update-toast-id"
import { useUpdateStore } from "@/features/updates/store/update-store"

import { toast } from "@/components/ui/toast"

export function withdrawUpdate() {
  if (useUpdateStore.getState().offered === null) return
  toast.close(UPDATE_TOAST_ID)
}
