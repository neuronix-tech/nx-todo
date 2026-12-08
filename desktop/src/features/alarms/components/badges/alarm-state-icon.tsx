import type { AlarmState } from "@/features/alarms/utils/alarm-state"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

import {
  IconAlarm,
  IconAlarmOff,
  IconBellRinging,
  IconZzz,
} from "@tabler/icons-react"

interface AlarmStateIconProps {
  state: AlarmState | "missed"
  className?: string
}

export function AlarmStateIcon({ state, className }: AlarmStateIconProps) {
  if (state === "ringing") {
    return (
      <IconBellRinging
        className={cn(toneClasses("red").text, "animate-pulse", className)}
      />
    )
  }
  if (state === "missed") {
    return <IconAlarm className={cn(toneClasses("amber").text, className)} />
  }
  if (state === "snoozed") {
    return <IconZzz className={cn(toneClasses("amber").text, className)} />
  }
  if (state === "off") {
    return <IconAlarmOff className={cn("text-muted-foreground", className)} />
  }
  return <IconAlarm className={className} />
}
