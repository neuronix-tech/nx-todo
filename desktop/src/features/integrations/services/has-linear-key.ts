import { runCommand } from "@/services/desktop/run-command"

export function hasLinearKey(): Promise<boolean> {
  return runCommand("has_linear_key")
}
