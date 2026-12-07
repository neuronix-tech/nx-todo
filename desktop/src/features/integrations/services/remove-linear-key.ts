import { runCommand } from "@/services/desktop/run-command"

export function removeLinearKey(): Promise<void> {
  return runCommand("remove_linear_key")
}
