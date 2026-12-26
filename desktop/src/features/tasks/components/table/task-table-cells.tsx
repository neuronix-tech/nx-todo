import { memo } from "react"

import { TASK_COLUMNS } from "@/features/tasks/constants/task-columns"
import { cn } from "@/lib/utils"

import type { TaskRowContentProps } from "@/features/tasks/components/groups/task-row-frame"
import { TaskCell } from "@/features/tasks/components/table/task-cell"

export const TaskTableCells = memo(function TaskTableCells({
  task,
}: TaskRowContentProps) {
  return TASK_COLUMNS.map(({ id, label, className, field }) => (
    <div key={id} role="cell" className={cn("h-9 shrink-0", className)}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={`${label}: ${task.title}`}
        data-field={field}
        className={cn(
          "flex h-9 w-full min-w-0 items-center gap-2 overflow-hidden text-left",
          field && "rounded-md px-2 hover:bg-foreground/5"
        )}
      >
        <TaskCell task={task} columnId={id} />
      </button>
    </div>
  ))
})
