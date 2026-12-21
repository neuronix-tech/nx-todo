import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { describePlan } from "@/features/alarms/utils/describe-plan"
import { formatAlarmTime } from "@/features/alarms/utils/format-alarm-time"
import { useNow } from "@/hooks/dates/use-now"
import { cn } from "@/lib/utils"

import { PickerPopover } from "@/components/forms/picker-popover"
import { AlarmPlanMenu } from "@/features/alarms/components/selectors/alarm-plan-menu"
import { IconAlarm, IconRepeat } from "@tabler/icons-react"

interface AlarmPlanPickerProps {
  value: AlarmPlan | null
  dueDate: string | null
  onChange: (plan: AlarmPlan | null) => void
}

export function AlarmPlanPicker({
  value,
  dueDate,
  onChange,
}: AlarmPlanPickerProps) {
  const now = useNow()

  return (
    <PickerPopover
      label={value ? `Alarm, ${describePlan(value, now)}` : "Alarm"}
      className={cn(value === null && "text-muted-foreground")}
      contentClassName="w-auto"
      renderContent={({ initialSearch, close }) => (
        <AlarmPlanMenu
          value={value}
          dueDate={dueDate}
          initialSearch={initialSearch}
          onChoose={(plan) => {
            onChange(plan)
            close()
          }}
        />
      )}
    >
      {value?.repeatDays ? <IconRepeat /> : <IconAlarm />}
      {value ? formatAlarmTime(value.time) : "Alarm"}
    </PickerPopover>
  )
}
