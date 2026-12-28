import { runCommand } from "@/services/desktop/run-command"

export function getFocusList(): Promise<string> {
  return runCommand("get_focus_list")
}
