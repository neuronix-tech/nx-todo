import { findUpdate } from "@/features/updates/services/find-update"
import { updateNow } from "@/features/updates/utils/update-now"
import { useUpdateStore } from "@/features/updates/store/update-store"

import { errorToast } from "@/components/feedback/form-toast"
import { toast } from "@/components/ui/toast"

export async function checkForUpdate(isAsked: boolean) {
  const store = useUpdateStore.getState()
  if (store.state === "checking" || store.state === "installing") return
  store.setState("checking")
  try {
    const update = await findUpdate()
    store.setUpdate(update)
    store.setState(update ? "idle" : "current")
    if (update) announceUpdate(update.version, isAsked)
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

function announceUpdate(version: string, isAsked: boolean) {
  const store = useUpdateStore.getState()
  if (store.announced === version && !isAsked) return
  store.announce(version)
  toast.add({
    type: "update",
    title: `nx-todo ${version} is ready.`,
    description:
      "The app restarts with the new version, and nothing you did is lost.",
    timeout: 0,
    actionProps: { children: "Update now", onClick: () => void updateNow() },
  })
}
