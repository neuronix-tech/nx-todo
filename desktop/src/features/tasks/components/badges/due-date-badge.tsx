import { daysUntil, formatDueDate } from "@/lib/format/dates"
import { cn } from "@/lib/utils"

import { IconCalendar } from "@tabler/icons-react"

interface DueDateBadgeProps {
  dueDate: string
  isDone: boolean
}

export function DueDateBadge({ dueDate, isDone }: DueDateBadgeProps) {
  const days = daysUntil(dueDate)
  return (
    <span
      className={cn(
        "flex items-center gap-1 text-[0.6875rem] text-muted-foreground",
        !isDone && days === 0 && "text-amber-600 dark:text-amber-400",
        !isDone && days < 0 && "text-red-600 dark:text-red-400"
      )}
    >
      <IconCalendar className="size-3" />
      {formatDueDate(dueDate)}
    </span>
  )
}
