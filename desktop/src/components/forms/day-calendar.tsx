import { useState } from "react"
import { parseISO } from "date-fns"
import type { Matcher } from "react-day-picker"

import { toDateKey } from "@/lib/format/dates"
import { cn } from "@/lib/utils"

import { CalendarRoot } from "@/components/forms/calendar-root"
import { FocusedDayButton } from "@/components/forms/focused-day-button"
import { Calendar } from "@/components/ui/calendar"

const CALENDAR_PARTS = { Root: CalendarRoot, DayButton: FocusedDayButton }

interface DayCalendarProps {
  value: string | null
  autoFocus?: boolean
  disabled?: Matcher
  className?: string
  onSelect: (value: string) => void
  onDayFocus?: (value: string) => void
}

export function DayCalendar({
  value,
  autoFocus,
  disabled,
  className,
  onSelect,
  onDayFocus,
}: DayCalendarProps) {
  const selected = value ? parseISO(value) : undefined
  const [shownValue, setShownValue] = useState(value)
  const [month, setMonth] = useState(selected ?? new Date())

  if (value !== shownValue) {
    setShownValue(value)
    if (selected) setMonth(selected)
  }

  return (
    <Calendar
      mode="single"
      required
      fixedWeeks
      autoFocus={autoFocus}
      disabled={disabled}
      selected={selected}
      month={month}
      onMonthChange={setMonth}
      components={CALENDAR_PARTS}
      className={cn("bg-transparent", className)}
      onSelect={(date) => onSelect(toDateKey(date))}
      onDayFocus={(date) => onDayFocus?.(toDateKey(date))}
    />
  )
}
