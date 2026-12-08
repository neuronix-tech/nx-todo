import { runCommand } from "@/services/desktop/run-command"

export function previewAlarmTone(tone: string, volume: number): Promise<void> {
  return runCommand("preview_alarm_tone", { tone, volume })
}
