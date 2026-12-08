import type { Alarm } from "@/types/bindings/alarms"
import { runCommand } from "@/services/desktop/run-command"

export function setAlarmOn(id: string, isOn: boolean): Promise<Alarm> {
  return runCommand("set_alarm_on", { id, isOn })
}
