import { runCommand } from "@/services/desktop/run-command"
import type { ItemCheck } from "@/types/bindings/integrations"

export function checkTaskDeletion(id: string): Promise<ItemCheck[]> {
  return runCommand("check_task_deletion", { id })
}
