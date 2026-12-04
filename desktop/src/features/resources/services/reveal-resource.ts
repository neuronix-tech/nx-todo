import { runCommand } from "@/services/desktop/run-command"

export function revealResource(id: string): Promise<void> {
  return runCommand("reveal_resource", { id })
}
