import { runCommand } from "@/services/desktop/run-command"

export function openBackupsFolder(): Promise<void> {
  return runCommand("open_backups_folder")
}
