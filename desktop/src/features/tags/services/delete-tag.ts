import { runCommand } from "@/services/desktop/run-command"

export function deleteTag(id: string): Promise<void> {
  return runCommand("delete_tag", { id })
}
