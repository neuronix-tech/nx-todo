import { format } from "date-fns"

import { atTime } from "@/features/alarms/utils/next-ring"

export function formatAlarmTime(time: string): string {
  return format(atTime(new Date(), time), "h:mm a")
}
