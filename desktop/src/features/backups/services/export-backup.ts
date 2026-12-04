import { runCommand } from "@/services/desktop/run-command"

export function exportBackup(path: string): Promise<void> {
  return runCommand("export_backup", { path })
}
