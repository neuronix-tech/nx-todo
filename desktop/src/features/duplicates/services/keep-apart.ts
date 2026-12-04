import { runCommand } from "@/services/desktop/run-command"

export function keepApart(resourceId: string): Promise<void> {
  return runCommand("keep_apart", { resourceId })
}
