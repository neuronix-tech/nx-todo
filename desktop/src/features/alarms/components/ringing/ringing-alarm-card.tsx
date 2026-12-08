import type { SnoozeChoice } from "@/features/alarms/constants/snooze-choices"
import { describeRepeat } from "@/features/alarms/utils/describe-repeat"
import { formatAlarmTime } from "@/features/alarms/utils/format-alarm-time"
import { isMissed } from "@/features/alarms/utils/is-missed"
import { ringingLabel } from "@/features/alarms/utils/ringing-label"
import { taskCode } from "@/features/tasks/utils/task-code"
import type { Alarm } from "@/types/bindings/alarms"
import type { Task } from "@/types/bindings/tasks"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { AlarmStateIcon } from "@/features/alarms/components/badges/alarm-state-icon"
import { RingingAlarmRow } from "@/features/alarms/components/ringing/ringing-alarm-row"
import { SnoozeChoiceGrid } from "@/features/alarms/components/ringing/snooze-choice-grid"
import { IconCircleCheck, IconExternalLink, IconZzz } from "@tabler/icons-react"

interface RingingAlarmCardProps {
  alarms: Alarm[]
  now: Date
  taskOf: (alarm: Alarm) => Task | null
  canMarkDone: (alarm: Alarm) => boolean
  onStopAll: () => void
  onSnoozeAll: (choice?: SnoozeChoice) => void
  onStop: (alarm: Alarm) => void
  onSnooze: (alarm: Alarm) => void
  onOpen: (alarm: Alarm) => void
  onDone: (alarm: Alarm) => void
}

function headline(alarms: Alarm[], now: Date): string {
  const missed = alarms.filter((alarm) => isMissed(alarm, now)).length
  if (alarms.length === 1) return missed ? "Missed alarm" : "Alarm"
  if (missed === alarms.length) return `${alarms.length} missed alarms`
  return `${alarms.length} alarms`
}

export function RingingAlarmCard({
  alarms,
  now,
  taskOf,
  canMarkDone,
  onStopAll,
  onSnoozeAll,
  onStop,
  onSnooze,
  onOpen,
  onDone,
}: RingingAlarmCardProps) {
  const [first] = alarms
  if (!first) return null
  const isSingle = alarms.length === 1
  const task = taskOf(first)
  const isQuiet = alarms.every((alarm) => isMissed(alarm, now))
  const details = [
    ringingLabel(first, now),
    first.repeatDays ? describeRepeat(first.repeatDays) : null,
  ].filter(Boolean)

  return (
    <section aria-label="Ringing alarm" className="flex flex-col">
      <header
        data-tauri-drag-region
        className="flex items-center gap-2 px-4 pt-4 text-xs text-muted-foreground"
      >
        <AlarmStateIcon
          state={isQuiet ? "missed" : "ringing"}
          className="size-4"
        />
        <span data-tauri-drag-region className="font-medium text-foreground">
          {headline(alarms, now)}
        </span>
        {isSingle && task && (
          <span data-tauri-drag-region className="ml-auto font-mono">
            {taskCode(task)}
          </span>
        )}
      </header>
      {isSingle ? (
        <div data-tauri-drag-region className="flex flex-col gap-1 px-4 pt-2">
          <p
            data-tauri-drag-region
            className="text-5xl/none font-semibold tracking-tight tabular-nums"
          >
            {formatAlarmTime(first.time)}
          </p>
          <TruncatedText
            text={task?.title ?? "A deleted task"}
            className="mt-1 line-clamp-2 text-sm font-medium whitespace-normal"
          />
          <p className="text-xs text-muted-foreground">{details.join(" · ")}</p>
        </div>
      ) : (
        <ul className="mt-2 max-h-72 divide-y overflow-y-auto border-y">
          {alarms.map((alarm) => (
            <RingingAlarmRow
              key={alarm.id}
              alarm={alarm}
              task={taskOf(alarm)}
              now={now}
              canMarkDone={canMarkDone(alarm)}
              onStop={() => onStop(alarm)}
              onSnooze={() => onSnooze(alarm)}
              onOpen={() => onOpen(alarm)}
              onDone={() => onDone(alarm)}
            />
          ))}
        </ul>
      )}
      <div className="grid grid-cols-2 gap-2 px-4 pt-4">
        <Button variant="outline" size="lg" onClick={() => onSnoozeAll()}>
          <IconZzz />
          {isSingle ? "Snooze" : "Snooze all"}
          <Kbd className="ml-auto">S</Kbd>
        </Button>
        <Button size="lg" onClick={onStopAll}>
          {isSingle ? "Stop" : "Stop all"}
          <Kbd className="ml-auto">⌘↵</Kbd>
        </Button>
      </div>
      <SnoozeChoiceGrid
        label={isSingle ? "Snooze for" : "Snooze all for"}
        onSnooze={onSnoozeAll}
      />
      {isSingle ? (
        <footer className="mt-4 flex items-center gap-1 border-t px-2 py-2">
          {task && (
            <Button variant="ghost" size="sm" onClick={() => onOpen(first)}>
              <IconExternalLink />
              Open task
              <Kbd>O</Kbd>
            </Button>
          )}
          {canMarkDone(first) && (
            <Button variant="ghost" size="sm" onClick={() => onDone(first)}>
              <IconCircleCheck />
              Mark done
              <Kbd>D</Kbd>
            </Button>
          )}
        </footer>
      ) : (
        <div className="h-4" />
      )}
    </section>
  )
}
