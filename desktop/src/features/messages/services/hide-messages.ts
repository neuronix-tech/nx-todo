import { runCommand } from "@/services/desktop/run-command"

export function hideMessages(): Promise<void> {
  return runCommand("hide_messages")
}
