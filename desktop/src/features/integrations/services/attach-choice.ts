import { attachItem } from "@/features/integrations/services/attach-item"
import { createTaskIssue } from "@/features/integrations/services/create-task-issue"
import { createTaskWorktree } from "@/features/integrations/services/create-task-worktree"
import type { AppChoice } from "@/features/integrations/types/app-choice"
import { attachLink } from "@/features/resources/services/attach-link"

export function attachChoice(taskId: string, choice: AppChoice): Promise<void> {
  switch (choice.kind) {
    case "item":
      return attachItem(taskId, choice.provider, choice.externalId)
    case "worktree":
      return createTaskWorktree(taskId, choice.repositoryId)
    case "issue":
      return createTaskIssue(taskId, choice.team)
    case "link":
      return attachLink(taskId, choice.link)
  }
}
