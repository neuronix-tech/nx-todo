import { runCommand } from "@/services/desktop/run-command"

export function attachLink(taskId: string, link: string): Promise<void> {
  return runCommand("attach_link", { taskId, link })
}
