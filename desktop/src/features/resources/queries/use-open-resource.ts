import { openResource } from "@/features/resources/services/open-resource"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

export function useOpenResource() {
  return useDesktopMutation(openResource)
}
