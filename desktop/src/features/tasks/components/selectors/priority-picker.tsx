import { PRIORITY_OPTIONS } from "@/features/tasks/constants/priority-options"
import {
  isPriority,
  priorityDefinition,
} from "@/features/tasks/constants/priorities"
import type { Priority } from "@/types/bindings/tasks"
import { cn } from "@/lib/utils"

import { OptionPicker } from "@/components/forms/option-picker"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"

interface PriorityPickerProps {
  value: Priority
  variant?: "outline" | "ghost"
  onChange: (priority: Priority) => void
}

export function PriorityPicker({
  value,
  variant,
  onChange,
}: PriorityPickerProps) {
  function handleChange([priority]: string[]) {
    if (priority && isPriority(priority)) onChange(priority)
  }

  const emptyLabel = variant === "ghost" ? "Set priority" : "Priority"

  return (
    <OptionPicker
      label="Priority"
      placeholder="Set priority..."
      variant={variant}
      className={cn(value === "none" && "text-muted-foreground")}
      options={PRIORITY_OPTIONS}
      selected={[value]}
      onChange={handleChange}
    >
      <PriorityIcon priority={value} />
      {value === "none" ? emptyLabel : priorityDefinition(value).label}
    </OptionPicker>
  )
}
