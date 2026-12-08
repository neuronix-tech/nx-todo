import { useState, type ReactNode } from "react"

import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useTaskAlarms } from "@/features/alarms/hooks/use-task-alarms"
import { useAlarmDialogStore } from "@/features/alarms/store/alarm-dialog-store"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { alarmPresets } from "@/features/alarms/utils/alarm-presets"
import { describeAlarm } from "@/features/alarms/utils/describe-alarm"
import { formatAlarmTime } from "@/features/alarms/utils/format-alarm-time"
import { describePlan } from "@/features/alarms/utils/describe-plan"
import { nextRing } from "@/features/alarms/utils/next-ring"
import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"
import { timeLeft } from "@/features/alarms/utils/time-left"
import { useNow } from "@/hooks/dates/use-now"
import { matchScore } from "@/lib/search/match-score"
import type { Task } from "@/types/bindings/tasks"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  IconAlarm,
  IconAlarmOff,
  IconAlarmPlus,
  IconCalendarTime,
  IconRepeat,
} from "@tabler/icons-react"

interface AlarmTimeListProps {
  task: Task
  onDone: () => void
}

interface ListItemProps {
  value: string
  icon: ReactNode
  label: string
  detail?: string
  isDisabled?: boolean
  onSelect: () => void
}

function ListItem({
  value,
  icon,
  label,
  detail,
  isDisabled = false,
  onSelect,
}: ListItemProps) {
  return (
    <CommandItem value={value} disabled={isDisabled} onSelect={onSelect}>
      {icon}
      <span className="min-w-0 flex-1 break-words">{label}</span>
      {detail && (
        <span className="shrink-0 text-[0.6875rem] text-muted-foreground tabular-nums">
          {detail}
        </span>
      )}
    </CommandItem>
  )
}

export function AlarmTimeList({ task, onDone }: AlarmTimeListProps) {
  const [search, setSearch] = useState("")
  const now = useNow()
  const alarms = useTaskAlarms(task.id)
  const { save, remove } = useAlarmActions()
  const openEditor = useAlarmDialogStore((state) => state.openEditor)
  const typed = parseAlarmText(search, now)
  const typedRing = typed && nextRing(typed, now)
  const presets = alarmPresets(now, task.dueDate).filter(({ label, plan }) =>
    matches(`${label} ${describePlan(plan, now)}`)
  )
  const groups = [...new Set(presets.map(({ group }) => group))]
  const shownAlarms = alarms.filter((alarm) =>
    matches(`alarm ${describePlan(alarm, now)} ${describeAlarm(alarm, now)}`)
  )
  const canChoose = matches("choose a date and time custom")
  const canDeleteAll =
    alarms.length > 0 && matches("delete remove clear all alarms")

  function matches(text: string) {
    return search.trim() === "" || matchScore(text, search) > 0
  }

  function choose(plan: AlarmPlan, text?: string) {
    const fresh = text === undefined ? null : parseAlarmText(text, new Date())
    save({ id: null, taskId: task.id, plan: fresh ?? plan })
    onDone()
  }

  function detailOf(plan: AlarmPlan, group: string) {
    return group === "Soon"
      ? formatAlarmTime(plan.time)
      : describePlan(plan, now)
  }

  function edit(alarmId: string | null) {
    onDone()
    openEditor(task.id, alarms.find(({ id }) => id === alarmId) ?? null)
  }

  function deleteAll() {
    remove(alarms)
    onDone()
  }

  return (
    <Command loop shouldFilter={false} className="rounded-lg">
      <CommandInput
        autoFocus
        placeholder="When? Try 5pm, in 20 min, tomorrow 9am or weekdays 8:30..."
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        <CommandEmpty>
          Type a time, like 5pm, in 20 min or tomorrow 9am.
        </CommandEmpty>
        {typed && (
          <CommandGroup heading="Set alarm">
            <ListItem
              value={`typed ${search}`}
              icon={<IconAlarmPlus />}
              label={describePlan(typed, now)}
              detail={
                typedRing ? timeLeft(typedRing, now) : "This time has passed"
              }
              isDisabled={!typedRing}
              onSelect={() => choose(typed, search)}
            />
          </CommandGroup>
        )}
        {groups.map((group) => (
          <CommandGroup key={group} heading={group}>
            {presets
              .filter((preset) => preset.group === group)
              .map(({ label, plan, text, group: presetGroup }) => (
                <ListItem
                  key={label}
                  value={`preset ${label}`}
                  icon={plan.repeatDays ? <IconRepeat /> : <IconAlarm />}
                  label={label}
                  detail={detailOf(plan, presetGroup)}
                  onSelect={() => choose(plan, text)}
                />
              ))}
          </CommandGroup>
        ))}
        {canChoose && (
          <CommandGroup heading="More">
            <ListItem
              value="choose"
              icon={<IconCalendarTime />}
              label="Choose a date and time..."
              onSelect={() => edit(null)}
            />
          </CommandGroup>
        )}
        {(shownAlarms.length > 0 || canDeleteAll) && (
          <CommandGroup heading="Alarms of this task">
            {shownAlarms.map((alarm) => (
              <ListItem
                key={alarm.id}
                value={`alarm ${alarm.id}`}
                icon={alarm.isOn ? <IconAlarm /> : <IconAlarmOff />}
                label={`Edit ${describePlan(alarm, now)}`}
                detail={describeAlarm(alarm, now)}
                onSelect={() => edit(alarm.id)}
              />
            ))}
            {canDeleteAll && (
              <ListItem
                value="delete all"
                icon={<IconAlarmOff />}
                label={
                  alarms.length === 1
                    ? "Delete the alarm"
                    : `Delete all ${alarms.length} alarms`
                }
                onSelect={deleteAll}
              />
            )}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )
}
