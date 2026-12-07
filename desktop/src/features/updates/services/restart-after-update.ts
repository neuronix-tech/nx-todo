import { runCommand } from "@/services/desktop/run-command"

export function restartAfterUpdate(): Promise<void> {
  return runCommand("restart_after_update")
}
