import { attachLink } from "@/features/resources/services/attach-link"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

export function useAttachLink(taskId: string, onDone: () => void) {
  return useDesktopMutation((link: string) => attachLink(taskId, link), {
    onSuccess: onDone,
  })
}
