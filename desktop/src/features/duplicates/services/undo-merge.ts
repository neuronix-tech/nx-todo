import type { MergeRecord } from "@/types/bindings/duplicates"
import { runCommand } from "@/services/desktop/run-command"

export function undoMerge(record: MergeRecord): Promise<void> {
  return runCommand("undo_merge", { record })
}
