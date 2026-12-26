import { runCommand } from "@/services/desktop/run-command"

export function closePanel(): Promise<void> {
  return runCommand("close_panel")
}
