import { SNOOZE_CHOICES } from "@/features/alarms/constants/snooze-choices"
import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useAlarms } from "@/features/alarms/queries/use-alarms"
import { snoozeUntil } from "@/features/alarms/utils/snooze-until"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"

import { IconPlayerStop, IconZzz } from "@tabler/icons-react"

export function useAlarmTransactions(): GlobalTransaction[] {
  const { data: alarms = [] } = useAlarms()
  const { stop, snooze } = useAlarmActions()
  const ringing = alarms.filter((alarm) => alarm.ringingSince)
  if (ringing.length === 0) return []

  function snoozeAll(key: string) {
    const choice = SNOOZE_CHOICES.find((option) => option.key === key)
    const until = choice && snoozeUntil(choice, new Date())
    if (until) for (const alarm of ringing) snooze({ alarm, until })
  }

  function stopAll() {
    for (const alarm of ringing) stop(alarm)
  }

  return [
    {
      code: "AL03",
      title: "Stop the ringing alarm",
      area: "Alarms",
      keywords: "silence dismiss turn off",
      icon: <IconPlayerStop />,
      run: stopAll,
    },
    {
      code: "AL04",
      title: "Snooze the ringing alarm",
      area: "Alarms",
      keywords: "later remind again",
      icon: <IconZzz />,
      ask: {
        placeholder: "Snooze for...",
        options: SNOOZE_CHOICES.map(({ key, label }) => ({
          value: key,
          label,
          icon: <IconZzz />,
        })),
      },
      run: snoozeAll,
    },
  ]
}
