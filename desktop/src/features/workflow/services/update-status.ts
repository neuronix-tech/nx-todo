import type { StatusInput } from "@/types/bindings/workflow"
import { runCommand } from "@/services/desktop/run-command"

export function updateStatus(id: string, input: StatusInput): Promise<void> {
  return runCommand("update_status", { id, input })
}
