import { useBlockerOptions } from "@/features/tasks/hooks/use-blocker-options"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { OptionPicker } from "@/components/forms/option-picker"
import { IconLock } from "@tabler/icons-react"

interface BlockerPickerProps {
  task: Task
  variant?: "outline" | "ghost"
  onChange: (blockerIds: string[]) => void
}

export function BlockerPicker({ task, variant, onChange }: BlockerPickerProps) {
  const options = useBlockerOptions(task.id)
  const selected = options.filter((option) =>
    task.blockerIds.includes(option.value)
  )

  return (
    <OptionPicker
      isMultiple
      label="Blocked by"
      placeholder="Search tasks..."
      variant={variant}
      className={cn(selected.length === 0 && "text-muted-foreground")}
      options={options}
      selected={task.blockerIds}
      onChange={onChange}
    >
      <IconLock />
      <span className="truncate">
        {selected.map((option) => option.label).join(", ") || "Blocked by"}
      </span>
    </OptionPicker>
  )
}
