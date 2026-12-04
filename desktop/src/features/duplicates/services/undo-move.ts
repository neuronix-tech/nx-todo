import type { MoveRecord } from "@/types/bindings/duplicates"
import { runCommand } from "@/services/desktop/run-command"

export function undoMove(record: MoveRecord): Promise<void> {
  return runCommand("undo_move", { record })
}
