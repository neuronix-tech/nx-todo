import { runCommand } from "@/services/desktop/run-command"

export function openLink(link: string): Promise<void> {
  return runCommand("open_link", { link })
}
