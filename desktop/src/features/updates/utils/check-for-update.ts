import { findUpdate } from "@/features/updates/services/find-update"
import { offerUpdate } from "@/features/updates/utils/offer-update"
import { remindUpdate } from "@/features/updates/utils/remind-update"
import { withdrawUpdate } from "@/features/updates/utils/withdraw-update"
import { useUpdateStore } from "@/features/updates/store/update-store"

import { errorToast, successToast } from "@/components/feedback/form-toast"

export async function checkForUpdate(isAsked: boolean) {
  const store = useUpdateStore.getState()
  if (store.state === "checking" || store.state === "installing") return
  store.setState("checking")
  try {
    const update = await findUpdate()
    store.setUpdate(update)
    store.setState(update ? "idle" : "current")
    if (!update) {
      withdrawUpdate()
      if (isAsked) successToast("You have the latest version.")
    } else if (isAsked) {
      offerUpdate(update.version)
    } else {
      remindUpdate()
    }
  } catch {
    store.setState("failed")
    if (isAsked) {
      errorToast(
        "nx-todo couldn't check for updates.",
        "Check your internet connection, then try again."
      )
    }
  }
}
