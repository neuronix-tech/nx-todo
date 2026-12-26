import { runCommand } from "@/services/desktop/run-command"
import type { ItemCheck } from "@/types/bindings/integrations"

export function checkWorktrees(taskIds: string[]): Promise<ItemCheck[]> {
  return runCommand("check_worktrees", { taskIds })
}
