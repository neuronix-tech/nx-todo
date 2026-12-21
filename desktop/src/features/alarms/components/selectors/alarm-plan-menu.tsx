import { useState, type KeyboardEvent } from "react"

import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"

import { AlarmForm } from "@/features/alarms/components/forms/alarm-form"
import { AlarmPlanList } from "@/features/alarms/components/selectors/alarm-plan-list"

interface AlarmPlanMenuProps {
  value: AlarmPlan | null
  dueDate: string | null
  initialSearch: string
  onChoose: (plan: AlarmPlan | null) => void
}

export function AlarmPlanMenu({
  value,
  dueDate,
  initialSearch,
  onChoose,
}: AlarmPlanMenuProps) {
  const [isCustom, setCustom] = useState(false)

  function goBackOnEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return
    event.preventDefault()
    event.stopPropagation()
    setCustom(false)
  }

  if (!isCustom) {
    return (
      <div className="w-80">
        <AlarmPlanList
          hasAlarm={value !== null}
          dueDate={dueDate}
          initialSearch={initialSearch}
          onChoose={onChoose}
          onCustom={() => setCustom(true)}
        />
      </div>
    )
  }
  return (
    <div className="w-[29rem]" onKeyDown={goBackOnEscape}>
      <AlarmForm
        start={value}
        startsOnCalendar
        submitLabel="Set alarm"
        closeLabel="Back"
        onSave={onChoose}
        onClose={() => setCustom(false)}
      />
    </div>
  )
}
