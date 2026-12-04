import { runCommand } from "@/services/desktop/run-command"

export function restoreBackup(path: string): Promise<void> {
  return runCommand("restore_backup", { path })
}
