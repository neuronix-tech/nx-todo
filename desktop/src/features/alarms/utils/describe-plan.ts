import { parseISO } from "date-fns"

import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { describeDay } from "@/features/alarms/utils/describe-day"
import { describeRepeat } from "@/features/alarms/utils/describe-repeat"
import { formatAlarmTime } from "@/features/alarms/utils/format-alarm-time"
import { nextRing } from "@/features/alarms/utils/next-ring"

export function describePlan(plan: AlarmPlan, now: Date): string {
  const time = formatAlarmTime(plan.time)
  if (plan.repeatDays !== 0)
    return `${describeRepeat(plan.repeatDays)} at ${time}`
  const day = plan.date ? parseISO(plan.date) : nextRing(plan, now)
  return day ? `${describeDay(day, now)} at ${time}` : time
}
