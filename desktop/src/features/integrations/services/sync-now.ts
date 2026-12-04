import { runCommand } from "@/services/desktop/run-command"

export function syncNow(): Promise<void> {
  return runCommand("sync_now")
}
