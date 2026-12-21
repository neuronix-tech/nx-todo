import type { KeyboardEvent } from "react"

import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useAlarmDialogStore } from "@/features/alarms/store/alarm-dialog-store"
import {
  DEFAULT_SNOOZE,
  SNOOZE_CHOICES,
} from "@/features/alarms/constants/snooze-choices"
import { alarmState } from "@/features/alarms/utils/alarm-state"
import { describeAlarm } from "@/features/alarms/utils/describe-alarm"
import { formatAlarmTime } from "@/features/alarms/utils/format-alarm-time"
import { snoozeUntil } from "@/features/alarms/utils/snooze-until"
import { useOpenTask } from "@/features/tasks/hooks/actions/use-open-task"
import { taskCode } from "@/features/tasks/utils/task-code"
import { useNow } from "@/hooks/dates/use-now"
import { cn } from "@/lib/utils"
import type { Alarm } from "@/types/bindings/alarms"
import type { Task } from "@/types/bindings/tasks"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { AlarmStateIcon } from "@/features/alarms/components/badges/alarm-state-icon"
import { IconPencil, IconTrash } from "@tabler/icons-react"

interface AlarmRowProps {
  alarm: Alarm
  task?: Task | null
}

export function AlarmRow({ alarm, task = null }: AlarmRowProps) {
  const now = useNow()
  const state = alarmState(alarm)
  const openEditor = useAlarmDialogStore((store) => store.openEditor)
  const { openTask } = useOpenTask()
  const { toggle, stop, snooze, remove } = useAlarmActions()
  const time = formatAlarmTime(alarm.time)
  const defaultSnooze = SNOOZE_CHOICES.find(({ key }) => key === DEFAULT_SNOOZE)

  function edit() {
    openEditor(alarm.taskId, alarm)
  }

  function snoozeNow() {
    const until = defaultSnooze && snoozeUntil(defaultSnooze, new Date())
    if (until) snooze({ alarm, until })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === " ") {
      event.preventDefault()
      toggle(alarm, !alarm.isOn)
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault()
      remove([alarm])
    }
  }

  return (
    <li
      className={cn(
        "flex min-h-14 items-center gap-3 px-4 py-2 has-[[data-alarm-main]:focus-visible]:bg-accent",
        state === "ringing" && "bg-red-500/5"
      )}
    >
      <AlarmStateIcon state={state} className="size-4 shrink-0" />
      <button
        type="button"
        data-alarm-main
        aria-label={`Edit the alarm at ${time}`}
        className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-left outline-none"
        onClick={edit}
        onKeyDown={handleKeyDown}
      >
        <span
          className={cn(
            "text-lg/none font-semibold tabular-nums",
            state === "off" && "text-muted-foreground"
          )}
        >
          {time}
        </span>
        <TruncatedText
          text={describeAlarm(alarm, now)}
          className="max-w-full text-xs text-muted-foreground"
        />
      </button>
      {task && (
        <Button
          variant="ghost"
          size="sm"
          className="max-w-64 min-w-0 shrink text-muted-foreground"
          onClick={() => openTask(task.id)}
        >
          <span className="shrink-0 font-mono text-[0.6875rem]">
            {taskCode(task)}
          </span>
          <TruncatedText text={task.title} />
        </Button>
      )}
      {state === "ringing" && (
        <div className="flex shrink-0 gap-1">
          <Button variant="outline" size="sm" onClick={snoozeNow}>
            Snooze
          </Button>
          <Button size="sm" onClick={() => stop(alarm)}>
            Stop
          </Button>
        </div>
      )}
      {state === "snoozed" && (
        <Button
          variant="outline"
          size="sm"
          className="shrink-0"
          onClick={() => stop(alarm)}
        >
          Stop
        </Button>
      )}
      <div className="flex shrink-0 items-center gap-1">
        <Hint label="Edit alarm">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Edit alarm"
            onClick={edit}
          >
            <IconPencil />
          </Button>
        </Hint>
        <Hint label="Delete alarm" shortcut="⌫">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Delete alarm"
            onClick={() => remove([alarm])}
          >
            <IconTrash />
          </Button>
        </Hint>
      </div>
      <Switch
        aria-label={alarm.isOn ? "Turn off the alarm" : "Turn on the alarm"}
        checked={alarm.isOn}
        onCheckedChange={(isOn) => toggle(alarm, isOn)}
      />
    </li>
  )
}
