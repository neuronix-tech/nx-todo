import {
  SCHEDULE,
  useSchedule,
} from "@/features/integrations/hooks/use-schedule"
import {
  describeEventStart,
  describeEventTime,
} from "@/features/integrations/utils/calendar/describe-event-time"
import { fromInterval } from "@/features/integrations/utils/calendar/event-interval"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { TaskProperty } from "@/features/tasks/components/detail/task-property"
import { IconClock } from "@tabler/icons-react"

export function ScheduledProperty({ task }: { task: Task }) {
  const schedule = useSchedule()
  const shortcut = useShortcutLabel("scheduleTask")
  const event = schedule.eventOf(task)
  const time = event?.metadata.timeRange
    ? fromInterval(event.metadata.timeRange)
    : null

  if (!event && !schedule.isConnected) return null
  const now = new Date()

  return (
    <TaskProperty label="Scheduled">
      <Hint
        label={time ? describeEventTime(time, now) : SCHEDULE}
        shortcut={shortcut}
      >
        <Button
          variant="ghost"
          size="sm"
          className={cn("max-w-full min-w-0", !time && "text-muted-foreground")}
          onClick={() => schedule.open(task)}
        >
          <IconClock />
          <span className="truncate">
            {time ? describeEventStart(time, now) : SCHEDULE}
          </span>
        </Button>
      </Hint>
    </TaskProperty>
  )
}
