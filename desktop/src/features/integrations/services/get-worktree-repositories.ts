import type { WorktreeRepository } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getWorktreeRepositories(): Promise<WorktreeRepository[]> {
  return runCommand("list_worktree_repositories")
}
