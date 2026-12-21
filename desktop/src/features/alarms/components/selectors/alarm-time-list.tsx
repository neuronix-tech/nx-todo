import { useState } from "react"

import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useTaskAlarms } from "@/features/alarms/hooks/use-task-alarms"
import { useAlarmDialogStore } from "@/features/alarms/store/alarm-dialog-store"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { describeAlarm } from "@/features/alarms/utils/describe-alarm"
import { describePlan } from "@/features/alarms/utils/describe-plan"
import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"
import { useNow } from "@/hooks/dates/use-now"
import { matchScore } from "@/lib/search/match-score"
import type { Task } from "@/types/bindings/tasks"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
} from "@/components/ui/command"
import { AlarmChoiceGroups } from "@/features/alarms/components/selectors/alarm-choice-groups"
import { AlarmChoiceItem } from "@/features/alarms/components/selectors/alarm-choice-item"
import { IconAlarm, IconAlarmOff, IconCalendarTime } from "@tabler/icons-react"

interface AlarmTimeListProps {
  tasks: Task[]
  onDone: () => void
}

export function AlarmTimeList({ tasks, onDone }: AlarmTimeListProps) {
  const [search, setSearch] = useState("")
  const now = useNow()
  const only = tasks.length === 1 ? (tasks[0] ?? null) : null
  const alarms = useTaskAlarms(only?.id ?? null)
  const { saveForTasks, remove } = useAlarmActions()
  const openEditor = useAlarmDialogStore((state) => state.openEditor)
  const shownAlarms = alarms.filter((alarm) =>
    matches(`alarm ${describePlan(alarm, now)} ${describeAlarm(alarm, now)}`)
  )
  const canChoose = only !== null && matches("choose a date and time custom")
  const canDeleteAll =
    alarms.length > 0 && matches("delete remove clear all alarms")

  function matches(text: string) {
    return search.trim() === "" || matchScore(text, search) > 0
  }

  function choose(plan: AlarmPlan, text?: string) {
    const fresh = text === undefined ? null : parseAlarmText(text, new Date())
    saveForTasks({ tasks, plan: fresh ?? plan })
    onDone()
  }

  function edit(alarmId: string | null) {
    if (!only) return
    onDone()
    openEditor(only.id, alarms.find(({ id }) => id === alarmId) ?? null)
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
        <AlarmChoiceGroups
          search={search}
          now={now}
          dueDate={only?.dueDate ?? null}
          matches={matches}
          onChoose={choose}
        />
        {canChoose && (
          <CommandGroup heading="More">
            <AlarmChoiceItem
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
              <AlarmChoiceItem
                key={alarm.id}
                value={`alarm ${alarm.id}`}
                icon={alarm.isOn ? <IconAlarm /> : <IconAlarmOff />}
                label={`Edit ${describePlan(alarm, now)}`}
                detail={describeAlarm(alarm, now)}
                onSelect={() => edit(alarm.id)}
              />
            ))}
            {canDeleteAll && (
              <AlarmChoiceItem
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
