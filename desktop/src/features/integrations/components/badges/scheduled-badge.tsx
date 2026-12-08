import {
  describeEventStart,
  describeEventTime,
} from "@/features/integrations/utils/calendar/describe-event-time"
import { fromInterval } from "@/features/integrations/utils/calendar/event-interval"
import { propertyResources } from "@/features/resources/utils/app-resources"
import type { Task } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"
import { Badge } from "@/components/ui/badge"
import { IconClock } from "@tabler/icons-react"

export function ScheduledBadge({ task }: { task: Task }) {
  const [event] = propertyResources(task.resources)
  const range = event?.metadata.timeRange
  const time = range ? fromInterval(range) : null
  if (!time) return null
  const now = new Date()

  return (
    <Hint label={`Scheduled ${describeEventTime(time, now)}`}>
      <Badge
        variant="ghost"
        className="px-0 text-muted-foreground hover:bg-transparent"
      >
        <IconClock />
        {describeEventStart(time, now)}
      </Badge>
    </Hint>
  )
}
