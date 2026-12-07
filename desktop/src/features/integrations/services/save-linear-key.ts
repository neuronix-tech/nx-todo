import { runCommand } from "@/services/desktop/run-command"

export function saveLinearKey(key: string): Promise<string> {
  return runCommand("save_linear_key", { key })
}
