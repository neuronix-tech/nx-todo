import { formatAlarmTime } from "@/features/alarms/utils/format-alarm-time"
import { isMissed } from "@/features/alarms/utils/is-missed"
import { ringingLabel } from "@/features/alarms/utils/ringing-label"
import { taskCode } from "@/features/tasks/utils/task-code"
import type { Alarm } from "@/types/bindings/alarms"
import type { Task } from "@/types/bindings/tasks"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { AlarmStateIcon } from "@/features/alarms/components/badges/alarm-state-icon"
import { IconCircleCheck, IconExternalLink } from "@tabler/icons-react"

interface RingingAlarmRowProps {
  alarm: Alarm
  task: Task | null
  now: Date
  canMarkDone: boolean
  onStop: () => void
  onSnooze: () => void
  onOpen: () => void
  onDone: () => void
}

export function RingingAlarmRow({
  alarm,
  task,
  now,
  canMarkDone,
  onStop,
  onSnooze,
  onOpen,
  onDone,
}: RingingAlarmRowProps) {
  const isLate = isMissed(alarm, now)

  return (
    <li className="flex items-center gap-2.5 px-4 py-2.5">
      <AlarmStateIcon
        state={isLate ? "missed" : "ringing"}
        className="size-4 shrink-0"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="shrink-0 text-base/none font-semibold tabular-nums">
            {formatAlarmTime(alarm.time)}
          </span>
          <TruncatedText
            text={task?.title ?? "A deleted task"}
            className="min-w-0 text-xs font-medium"
          />
        </div>
        <span className="truncate text-[0.6875rem] text-muted-foreground">
          {task && <span className="font-mono">{taskCode(task)} · </span>}
          {ringingLabel(alarm, now)}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {task && (
          <Hint label="Open task">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Open task"
              onClick={onOpen}
            >
              <IconExternalLink />
            </Button>
          </Hint>
        )}
        {canMarkDone && (
          <Hint label="Mark task done">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Mark task done"
              onClick={onDone}
            >
              <IconCircleCheck />
            </Button>
          </Hint>
        )}
        <Button variant="ghost" size="sm" onClick={onSnooze}>
          Snooze
        </Button>
        <Button variant="outline" size="sm" onClick={onStop}>
          Stop
        </Button>
      </div>
    </li>
  )
}
