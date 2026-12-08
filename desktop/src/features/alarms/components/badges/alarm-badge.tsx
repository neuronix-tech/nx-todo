import { differenceInCalendarDays, format, parseISO } from "date-fns"

import { useTaskAlarms } from "@/features/alarms/hooks/use-task-alarms"
import { alarmState } from "@/features/alarms/utils/alarm-state"
import { describeAlarm } from "@/features/alarms/utils/describe-alarm"
import { useNow } from "@/hooks/dates/use-now"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

import { Hint } from "@/components/feedback/hint"
import { Badge } from "@/components/ui/badge"
import { AlarmStateIcon } from "@/features/alarms/components/badges/alarm-state-icon"

const WEEK = 7

function shortRing(ringsAt: string, now: Date): string {
  const ring = parseISO(ringsAt)
  const days = differenceInCalendarDays(ring, now)
  if (days === 0) return format(ring, "h:mm a")
  if (days < WEEK) return format(ring, "EEE h:mm a")
  return format(ring, "MMM d")
}

export function AlarmBadge({ taskId }: { taskId: string }) {
  const now = useNow()
  const [alarm] = useTaskAlarms(taskId)
  if (!alarm) return null
  const state = alarmState(alarm)
  if (state === "off") return null
  const label =
    state === "ringing"
      ? "Ringing"
      : alarm.ringsAt
        ? shortRing(alarm.ringsAt, now)
        : ""

  return (
    <Hint label={`Alarm: ${describeAlarm(alarm, now)}`}>
      <Badge
        variant="ghost"
        className={cn(
          "px-1.5 tabular-nums",
          state === "ringing" && toneClasses("red").badge,
          state === "snoozed" && toneClasses("amber").badge,
          state === "on" && "px-0 text-muted-foreground hover:bg-transparent"
        )}
      >
        <AlarmStateIcon state={state} />
        {label}
      </Badge>
    </Hint>
  )
}
