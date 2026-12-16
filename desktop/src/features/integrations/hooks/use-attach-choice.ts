import { attachChoice } from "@/features/integrations/services/attach-choice"
import { useCreationStore } from "@/features/integrations/store/creation-store"
import type { AppChoice } from "@/features/integrations/types/app-choice"
import { attachedChoice } from "@/features/integrations/utils/attached-choice"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import {
  closeToast,
  loadingToast,
  successToast,
} from "@/components/feedback/form-toast"

interface Attachment {
  taskId: string
  choice: AppChoice
}

const CREATED = {
  worktree: { creating: "Creating a worktree in", created: "Worktree created" },
  issue: { creating: "Creating an issue in", created: "Issue created" },
}

async function attachWithProgress({ taskId, choice }: Attachment) {
  if (choice.kind !== "worktree" && choice.kind !== "issue") {
    return attachChoice(taskId, choice)
  }
  const waiting = loadingToast(
    `${CREATED[choice.kind].creating} ${choice.place}...`
  )
  try {
    return await attachChoice(taskId, choice)
  } finally {
    closeToast(waiting)
  }
}

export function useAttachChoice() {
  const rememberCreation = useCreationStore((state) => state.rememberCreation)
  const { mutate: openResource } = useOpenResource()

  return useDesktopMutation(attachWithProgress, {
    onSuccess: (resourceId, { choice }) => {
      if (choice.kind !== "worktree" && choice.kind !== "issue") return
      rememberCreation(attachedChoice(choice).id)
      successToast(
        `${CREATED[choice.kind].created} in ${choice.place}.`,
        undefined,
        resourceId
          ? { label: "Open", onClick: () => openResource(resourceId) }
          : undefined
      )
    },
  })
}
