import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import { dueLabel } from "@/features/tasks/utils/due-label"
import { dueLevel } from "@/features/tasks/utils/due-level"
import { useToday } from "@/hooks/dates/use-today"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

import { DatePicker } from "@/components/forms/date-picker"

interface DueDatePickerProps {
  value: string | null
  variant?: "outline" | "ghost"
  isDone?: boolean
  onChange: (dueDate: string | null) => void
}

export function DueDatePicker({
  value,
  variant,
  isDone = false,
  onChange,
}: DueDatePickerProps) {
  const today = useToday()
  const emptyLabel = variant === "ghost" ? "Set date" : "Due date"
  const level = value && !isDone ? dueLevel(value, today) : "later"
  const { tone, icon: LevelIcon } = DUE_LEVELS[level]

  return (
    <DatePicker
      label="Due date"
      noneLabel="No due date"
      variant={variant}
      className={cn(
        value === null && "text-muted-foreground",
        level !== "later" && toneClasses(tone).text
      )}
      value={value}
      onChange={onChange}
    >
      <LevelIcon />
      {value ? dueLabel(value, today, isDone) : emptyLabel}
    </DatePicker>
  )
}
