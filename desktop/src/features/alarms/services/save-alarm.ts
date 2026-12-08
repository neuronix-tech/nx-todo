import type { Alarm, AlarmInput } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function saveAlarm(
  id: string | null,
  input: AlarmInput
): Promise<Alarm> {
  return runCommand("save_alarm", { id, input })
}
