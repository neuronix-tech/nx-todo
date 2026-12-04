import { attachChoice } from "@/features/integrations/services/attach-choice"
import type { AppChoice } from "@/features/integrations/types/app-choice"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { successToast } from "@/components/feedback/form-toast"

interface Attachment {
  taskId: string
  choice: AppChoice
}

export function useAttachChoice() {
  return useDesktopMutation(
    ({ taskId, choice }: Attachment) => attachChoice(taskId, choice),
    {
      onSuccess: (_, { choice }) => {
        if (choice.kind === "worktree") successToast("Worktree created.")
        if (choice.kind === "issue") successToast("Issue created.")
      },
    }
  )
}
