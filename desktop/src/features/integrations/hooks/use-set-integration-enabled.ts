import { useNavigate } from "react-router"
import { getCurrentWindow } from "@tauri-apps/api/window"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { cancelGoogleSignIn } from "@/features/integrations/services/cancel-google-sign-in"
import { setIntegrationEnabled } from "@/features/integrations/services/set-integration-enabled"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import { useConfirmStore } from "@/store/confirm/confirm-store"
import type { Provider } from "@/types/bindings/integrations"

import {
  closeToast,
  successToast,
  waitingToast,
} from "@/components/feedback/form-toast"

interface Change {
  provider: Provider
  isEnabled: boolean
}

const SIGNS_IN: Provider[] = ["google-calendar"]

async function changeConnection({ provider, isEnabled }: Change) {
  if (!isEnabled || !SIGNS_IN.includes(provider)) {
    await setIntegrationEnabled(provider, isEnabled)
    return
  }
  const waiting = waitingToast(
    "Sign in to Google in your browser.",
    "Allow nx-todo to use your calendar there, then come back.",
    { label: "Cancel", onClick: () => void cancelGoogleSignIn() }
  )
  try {
    await setIntegrationEnabled(provider, isEnabled)
    await getCurrentWindow().setFocus()
  } finally {
    closeToast(waiting)
  }
}

export function useSetIntegrationEnabled() {
  const navigate = useNavigate()
  const { data: tasks = [] } = useTasks()
  const confirm = useConfirmStore((state) => state.confirm)
  const { mutate, isPending } = useDesktopMutation(changeConnection, {
    onSuccess: (_, { provider, isEnabled }) => {
      const { label } = INTEGRATION_DETAILS[provider]
      if (!isEnabled) {
        successToast(`${label} disconnected.`)
      } else if (provider === "link") {
        successToast(`${label} connected.`)
      } else {
        if (SIGNS_IN.includes(provider)) successToast(`${label} connected.`)
        void navigate(`/integrations/${provider}`)
      }
    },
  })

  function describeDisconnect(provider: Provider): string {
    if (provider === "link") {
      return "The links in your tasks will stay, but you won't be able to add new ones."
    }
    const { label } = INTEGRATION_DETAILS[provider]
    const count = tasks.filter(({ resources }) =>
      resources.some((resource) => resource.provider === provider)
    ).length
    const signsOut = SIGNS_IN.includes(provider)
      ? " nx-todo will sign out of your Google account."
      : ""
    const kept = `Nothing will be deleted in ${label}.${signsOut}`
    if (count === 0) return kept
    return `The ${countOf(count, "tasks")} linked to ${label} will stay in nx-todo but won't update anymore. ${kept} Deleting one of those tasks later only removes its link.`
  }

  function setEnabled(change: Change) {
    if (change.isEnabled) {
      mutate(change)
      return
    }
    confirm({
      title: `Disconnect ${INTEGRATION_DETAILS[change.provider].label}?`,
      description: describeDisconnect(change.provider),
      confirmLabel: `Disconnect ${INTEGRATION_DETAILS[change.provider].label}`,
      onConfirm: () => mutate(change),
    })
  }

  return { setEnabled, isPending }
}
