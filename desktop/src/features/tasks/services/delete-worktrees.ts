import { runCommand } from "@/services/desktop/run-command"
import type { DeletedWorktrees } from "@/types/bindings/tasks"

interface DeleteWorktreesInput {
  taskIds: string[]
  resourceIds: string[]
}

export function deleteWorktrees(
  input: DeleteWorktreesInput
): Promise<DeletedWorktrees> {
  return runCommand("delete_worktrees", { ...input })
}
