import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { IconCheck } from "@tabler/icons-react"

interface SelectBoxProps {
  task: Task
  className?: string
}

export function SelectBox({ task, className }: SelectBoxProps) {
  const canSelect = useTaskFocusStore((state) => state.canSelect)
  const isSelected = useTaskSelectionStore((state) =>
    state.selectedIds.has(task.id)
  )

  if (!canSelect) return null

  return (
    <span
      role="checkbox"
      aria-checked={isSelected}
      aria-label={`Select ${task.title}`}
      data-select-task
      className={cn(
        "flex shrink-0 items-center justify-center opacity-0 group-data-highlighted/task:opacity-100 group-data-selected/task:opacity-100",
        className
      )}
    >
      <span
        className={cn(
          "flex size-3.5 items-center justify-center rounded-[3px] border transition-colors duration-75 ease-out",
          isSelected
            ? "border-selection bg-selection text-white"
            : "border-ring/70 bg-background hover:border-selection"
        )}
      >
        {isSelected && <IconCheck className="size-3" stroke={3} />}
      </span>
    </span>
  )
}
