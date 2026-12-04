import { useNavigate } from "react-router"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { setIntegrationEnabled } from "@/features/integrations/services/set-integration-enabled"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Provider } from "@/types/bindings/integrations"

import { successToast } from "@/components/feedback/form-toast"

interface Change {
  provider: Provider
  isEnabled: boolean
}

export function useSetIntegrationEnabled() {
  const navigate = useNavigate()

  return useDesktopMutation(
    ({ provider, isEnabled }: Change) =>
      setIntegrationEnabled(provider, isEnabled),
    {
      onSuccess: (_, { provider, isEnabled }) => {
        const { label } = INTEGRATION_DETAILS[provider]
        if (!isEnabled) {
          successToast(`${label} disconnected.`, "Its tasks stay here.")
        } else if (provider === "link") {
          successToast(`${label} connected.`)
        } else {
          void navigate(`/integrations/${provider}`)
        }
      },
    }
  )
}
