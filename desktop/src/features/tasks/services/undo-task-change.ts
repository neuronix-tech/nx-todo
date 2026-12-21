import type { ChangeRecord } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function undoTaskChange(record: ChangeRecord): Promise<ChangeRecord> {
  return runCommand("undo_task_change", { record })
}
