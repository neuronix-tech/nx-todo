import { runCommand } from "@/services/desktop/run-command"

export function showFocusList(): Promise<void> {
  return runCommand("show_focus_list")
}
