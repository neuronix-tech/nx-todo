import { runCommand } from "@/services/desktop/run-command"

export function saveCaptureShortcut(shortcut: string): Promise<void> {
  return runCommand("save_capture_shortcut", { shortcut })
}
