import { installUpdate } from "@/features/updates/services/install-update"
import { useUpdateStore } from "@/features/updates/store/update-store"

import { errorToast } from "@/components/feedback/form-toast"

export async function updateNow() {
  const store = useUpdateStore.getState()
  if (!store.update || store.state === "installing") return
  store.setState("installing")
  try {
    await installUpdate(store.update)
  } catch {
    store.setState("failed")
    errorToast(
      "nx-todo couldn't install the update.",
      "Check your internet connection, then try again."
    )
  }
}
