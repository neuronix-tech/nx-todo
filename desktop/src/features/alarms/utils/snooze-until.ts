import type { SnoozeChoice } from "@/features/alarms/constants/snooze-choices"
import { nextRing } from "@/features/alarms/utils/next-ring"
import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"

export function snoozeUntil(choice: SnoozeChoice, now: Date): Date | null {
  const plan = parseAlarmText(choice.text, now)
  return plan && nextRing(plan, now)
}
