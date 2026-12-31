import { runCommand } from "@/services/desktop/run-command"

export function showMessages(): Promise<void> {
  return runCommand("show_messages")
}
