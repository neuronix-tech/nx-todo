import { runCommand } from "@/services/desktop/run-command"

export function updateTag(
  id: string,
  name: string,
  color: string
): Promise<void> {
  return runCommand("update_tag", { id, name, color })
}
