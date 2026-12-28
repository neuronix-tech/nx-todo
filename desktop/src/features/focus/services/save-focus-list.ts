import { runCommand } from "@/services/desktop/run-command"

export function saveFocusList(text: string): Promise<void> {
  return runCommand("save_focus_list", { text })
}
