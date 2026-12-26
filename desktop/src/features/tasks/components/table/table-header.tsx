import { TABLE_HEADER_HEIGHT } from "@/features/tasks/constants/row-sizes"
import { TASK_COLUMNS } from "@/features/tasks/constants/task-columns"
import { cn } from "@/lib/utils"

export function TableHeader() {
  return (
    <div
      role="row"
      style={{ height: TABLE_HEADER_HEIGHT }}
      className="sticky top-0 z-20 flex items-center bg-background pr-3 pl-7 text-xs font-medium"
    >
      {TASK_COLUMNS.map(({ id, label, className, field }) => (
        <div
          key={id}
          role="columnheader"
          className={cn("shrink-0", field && "px-2", className)}
        >
          {label}
        </div>
      ))}
    </div>
  )
}
