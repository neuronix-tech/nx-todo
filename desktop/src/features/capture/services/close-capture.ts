import { runCommand } from "@/services/desktop/run-command"

export function closeCapture(): Promise<void> {
  return runCommand("close_capture")
}
