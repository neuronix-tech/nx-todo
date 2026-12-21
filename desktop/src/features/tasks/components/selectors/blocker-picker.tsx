import { useTaskOptions } from "@/features/tasks/hooks/reading/use-task-options"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { OptionPicker } from "@/components/forms/option-picker"
import { IconLock } from "@tabler/icons-react"

interface BlockerPickerProps {
  task: Task
  onChange: (blockerIds: string[]) => void
}

export function BlockerPicker({ task, onChange }: BlockerPickerProps) {
  const options = useTaskOptions([task.id])
  const selected = options.filter((option) =>
    task.blockerIds.includes(option.value)
  )

  return (
    <OptionPicker
      isMultiple
      label="Blocked by"
      placeholder="Search tasks..."
      variant="ghost"
      className={cn(selected.length === 0 && "text-muted-foreground")}
      options={options}
      selected={task.blockerIds}
      onChange={onChange}
    >
      <IconLock />
      <span className="truncate">
        {selected.map((option) => option.label).join(", ") || "Add tasks"}
      </span>
    </OptionPicker>
  )
}
