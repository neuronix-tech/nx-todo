import { runCommand } from "@/services/desktop/run-command"
import type { FinishedLimit } from "@/types/bindings/preferences"

export function saveFinishedLimit(limit: FinishedLimit): Promise<void> {
  return runCommand("save_finished_limit", { limit })
}
