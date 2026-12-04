import type { StatusInput } from "@/types/bindings/workflow"
import { runCommand } from "@/services/desktop/run-command"

export function createStatus(input: StatusInput): Promise<void> {
  return runCommand("create_status", { input })
}
