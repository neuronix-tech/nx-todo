import { runCommand } from "@/services/desktop/run-command"

export function deleteResource(id: string): Promise<void> {
  return runCommand("delete_resource", { id })
}
