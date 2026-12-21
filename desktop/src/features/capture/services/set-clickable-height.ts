import { runCommand } from "@/services/desktop/run-command"

export function setClickableHeight(height: number): Promise<void> {
  return runCommand("set_capture_clickable_height", { height })
}
