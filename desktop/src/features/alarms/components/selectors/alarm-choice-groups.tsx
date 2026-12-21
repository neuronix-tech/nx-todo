import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { alarmPresets } from "@/features/alarms/utils/alarm-presets"
import { describePlan } from "@/features/alarms/utils/describe-plan"
import { formatAlarmTime } from "@/features/alarms/utils/format-alarm-time"
import { nextRing } from "@/features/alarms/utils/next-ring"
import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"
import { timeLeft } from "@/features/alarms/utils/time-left"

import { CommandGroup } from "@/components/ui/command"
import { AlarmChoiceItem } from "@/features/alarms/components/selectors/alarm-choice-item"
import { IconAlarm, IconAlarmPlus, IconRepeat } from "@tabler/icons-react"

interface AlarmChoiceGroupsProps {
  search: string
  now: Date
  dueDate: string | null
  matches: (text: string) => boolean
  onChoose: (plan: AlarmPlan, text?: string) => void
}

export function AlarmChoiceGroups({
  search,
  now,
  dueDate,
  matches,
  onChoose,
}: AlarmChoiceGroupsProps) {
  const typed = parseAlarmText(search, now)
  const typedRing = typed && nextRing(typed, now)
  const presets = alarmPresets(now, dueDate).filter(({ label, plan }) =>
    matches(`${label} ${describePlan(plan, now)}`)
  )
  const groups = [...new Set(presets.map(({ group }) => group))]

  function detailOf(plan: AlarmPlan, group: string) {
    return group === "Soon"
      ? formatAlarmTime(plan.time)
      : describePlan(plan, now)
  }

  return (
    <>
      {typed && (
        <CommandGroup heading="Set alarm">
          <AlarmChoiceItem
            value={`typed ${search}`}
            icon={<IconAlarmPlus />}
            label={describePlan(typed, now)}
            detail={
              typedRing ? timeLeft(typedRing, now) : "This time has passed"
            }
            isDisabled={!typedRing}
            onSelect={() => onChoose(typed, search)}
          />
        </CommandGroup>
      )}
      {groups.map((group) => (
        <CommandGroup key={group} heading={group}>
          {presets
            .filter((preset) => preset.group === group)
            .map(({ label, plan, text }) => (
              <AlarmChoiceItem
                key={label}
                value={`preset ${label}`}
                icon={plan.repeatDays ? <IconRepeat /> : <IconAlarm />}
                label={label}
                detail={detailOf(plan, group)}
                onSelect={() => onChoose(plan, text)}
              />
            ))}
        </CommandGroup>
      ))}
    </>
  )
}
