import { formatDueDate } from "@/lib/format/dates"
import { cn } from "@/lib/utils"

import { DatePicker } from "@/components/forms/date-picker"
import { IconCalendar } from "@tabler/icons-react"

interface DueDatePickerProps {
  value: string | null
  variant?: "outline" | "ghost"
  onChange: (dueDate: string | null) => void
}

export function DueDatePicker({
  value,
  variant,
  onChange,
}: DueDatePickerProps) {
  const emptyLabel = variant === "ghost" ? "Set date" : "Due date"

  return (
    <DatePicker
      label="Due date"
      variant={variant}
      className={cn(value === null && "text-muted-foreground")}
      value={value}
      onChange={onChange}
    >
      <IconCalendar />
      {value ? formatDueDate(value) : emptyLabel}
    </DatePicker>
  )
}
