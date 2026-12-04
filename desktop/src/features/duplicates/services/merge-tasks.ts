import type { MergeRecord } from "@/types/bindings/duplicates"
import { runCommand } from "@/services/desktop/run-command"

export function mergeTasks(
  keptId: string,
  joinedId: string
): Promise<MergeRecord> {
  return runCommand("merge_tasks", { keptId, joinedId })
}
