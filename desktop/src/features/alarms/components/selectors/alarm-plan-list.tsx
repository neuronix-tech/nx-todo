import { useState } from "react"

import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"
import { useNow } from "@/hooks/dates/use-now"
import { matchScore } from "@/lib/search/match-score"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandList,
} from "@/components/ui/command"
import { AlarmChoiceGroups } from "@/features/alarms/components/selectors/alarm-choice-groups"
import { AlarmChoiceItem } from "@/features/alarms/components/selectors/alarm-choice-item"
import { IconAlarmOff, IconCalendarTime } from "@tabler/icons-react"

interface AlarmPlanListProps {
  hasAlarm: boolean
  dueDate: string | null
  initialSearch?: string
  onChoose: (plan: AlarmPlan | null) => void
  onCustom: () => void
}

export function AlarmPlanList({
  hasAlarm,
  dueDate,
  initialSearch = "",
  onChoose,
  onCustom,
}: AlarmPlanListProps) {
  const [search, setSearch] = useState(initialSearch)
  const now = useNow()

  function matches(text: string) {
    return search.trim() === "" || matchScore(text, search) > 0
  }

  function choose(plan: AlarmPlan, text?: string) {
    const fresh = text === undefined ? null : parseAlarmText(text, new Date())
    onChoose(fresh ?? plan)
  }

  return (
    <Command loop shouldFilter={false} className="rounded-lg">
      <CommandInput
        autoFocus
        placeholder="When? Try 5pm, in 20 min or tomorrow 9am..."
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
          dueDate={dueDate}
          matches={matches}
          onChoose={choose}
        />
        {matches("choose a date and time custom") && (
          <CommandGroup heading="More">
            <AlarmChoiceItem
              value="choose"
              icon={<IconCalendarTime />}
              label="Choose a date and time..."
              onSelect={onCustom}
            />
          </CommandGroup>
        )}
        {hasAlarm && matches("no alarm remove clear") && (
          <CommandGroup>
            <AlarmChoiceItem
              value="no alarm"
              icon={<IconAlarmOff />}
              label="No alarm"
              onSelect={() => onChoose(null)}
            />
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )
}
