import { runCommand } from "@/services/desktop/run-command"
import type { ItemCheck } from "@/types/bindings/integrations"

export function checkTasksDeletion(ids: string[]): Promise<ItemCheck[]> {
  return runCommand("check_tasks_deletion", { ids })
}
