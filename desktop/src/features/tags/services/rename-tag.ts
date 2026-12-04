import { runCommand } from "@/services/desktop/run-command"

export function renameTag(id: string, name: string): Promise<void> {
  return runCommand("rename_tag", { id, name })
}
