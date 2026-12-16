import { attachItem } from "@/features/integrations/services/attach-item"
import { createTaskIssue } from "@/features/integrations/services/create-task-issue"
import { createTaskWorktree } from "@/features/integrations/services/create-task-worktree"
import type { AppChoice } from "@/features/integrations/types/app-choice"
import { attachLink } from "@/features/resources/services/attach-link"

export async function attachChoice(
  taskId: string,
  choice: AppChoice
): Promise<string | null> {
  switch (choice.kind) {
    case "item":
      await attachItem(taskId, choice.provider, choice.externalId)
      return null
    case "worktree":
      return createTaskWorktree(taskId, choice.repositoryId)
    case "issue":
      return createTaskIssue(taskId, choice.team)
    case "link":
      await attachLink(taskId, choice.link)
      return null
  }
}
