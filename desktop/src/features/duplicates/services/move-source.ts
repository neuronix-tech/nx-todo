import type { MoveRecord } from "@/types/bindings/duplicates"
import { runCommand } from "@/services/desktop/run-command"

export function moveSource(
  resourceId: string,
  taskId: string | null
): Promise<MoveRecord> {
  return runCommand("move_source", { resourceId, taskId })
}
