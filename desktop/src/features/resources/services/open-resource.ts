import { runCommand } from "@/services/desktop/run-command"

export function openResource(id: string): Promise<void> {
  return runCommand("open_resource", { id })
}
