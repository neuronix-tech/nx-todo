import { nextMonday } from "date-fns"

import { EVERY_DAY, WEEKDAYS } from "@/features/alarms/constants/repeat-days"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import { nextRing } from "@/features/alarms/utils/next-ring"
import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"
import { toDateKey } from "@/lib/format/dates"

export interface AlarmPreset {
  label: string
  group: string
  plan: AlarmPlan
  text?: string
}

const MORNING = "09:00"
const EVENING = "18:00"

const SOON = [
  { label: "In 10 minutes", text: "in 10 min" },
  { label: "In 30 minutes", text: "in 30 min" },
  { label: "In 1 hour", text: "in 1 hour" },
  { label: "In 3 hours", text: "in 3 hours" },
]

export function alarmPresets(now: Date, dueDate: string | null): AlarmPreset[] {
  const soon = SOON.flatMap(({ label, text }) => {
    const plan = parseAlarmText(text, now)
    return plan ? [{ label, group: "Soon", plan, text }] : []
  })
  const later: AlarmPreset[] = [
    {
      label: "This evening",
      group: "Later",
      plan: { time: EVENING, date: toDateKey(now), repeatDays: 0 },
    },
    {
      label: "Tomorrow morning",
      group: "Later",
      plan: parseAlarmText("tomorrow morning", now) ?? {
        time: MORNING,
        date: null,
        repeatDays: 0,
      },
    },
    {
      label: "Next Monday morning",
      group: "Later",
      plan: { time: MORNING, date: toDateKey(nextMonday(now)), repeatDays: 0 },
    },
    ...(dueDate
      ? [
          {
            label: "On the due date",
            group: "Later",
            plan: { time: MORNING, date: dueDate, repeatDays: 0 },
          },
        ]
      : []),
  ].filter(({ plan }) => nextRing(plan, now) !== null)
  const repeating: AlarmPreset[] = [
    {
      label: "Every morning",
      group: "Repeat",
      plan: { time: MORNING, date: null, repeatDays: EVERY_DAY },
    },
    {
      label: "Weekday mornings",
      group: "Repeat",
      plan: { time: MORNING, date: null, repeatDays: WEEKDAYS },
    },
  ]
  return [...soon, ...later, ...repeating]
}
