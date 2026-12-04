import { addDays, nextFriday, nextMonday } from "date-fns"

import { formatDueDate, toDateKey } from "@/lib/format/dates"

import { OptionList } from "@/components/forms/option-list"
import { IconCalendar, IconCalendarOff } from "@tabler/icons-react"

const NONE = "none"

interface DueDateListProps {
  value: string | null
  onSelect: (value: string | null) => void
}

function dueDateOptions() {
  const today = new Date()
  return [
    { label: "Today", date: today },
    { label: "Tomorrow", date: addDays(today, 1) },
    { label: "Friday", date: nextFriday(today) },
    { label: "Next week", date: nextMonday(today) },
    { label: "In two weeks", date: addDays(today, 14) },
    { label: "In a month", date: addDays(today, 30) },
  ].map(({ label, date }) => {
    const value = toDateKey(date)
    const day = formatDueDate(value)
    return {
      value,
      label: day === label ? label : `${label} · ${day}`,
      icon: <IconCalendar />,
    }
  })
}

export function DueDateList({ value, onSelect }: DueDateListProps) {
  const none = { value: NONE, label: "No due date", icon: <IconCalendarOff /> }
  const options = dueDateOptions().filter(
    (option, index, all) =>
      all.findIndex((other) => other.value === option.value) === index
  )

  return (
    <OptionList
      placeholder="Set due date..."
      options={[...options, none]}
      selected={[value ?? NONE]}
      onSelect={(next) => onSelect(next === NONE ? null : next)}
    />
  )
}
