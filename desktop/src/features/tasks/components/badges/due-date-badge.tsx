import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import { dueLabel } from "@/features/tasks/utils/due-label"
import { dueLevel } from "@/features/tasks/utils/due-level"
import { useToday } from "@/hooks/dates/use-today"
import { toneClasses } from "@/lib/colors/tones"
import { formatFullDay } from "@/lib/format/dates"
import { cn } from "@/lib/utils"

import { Hint } from "@/components/feedback/hint"
import { Badge } from "@/components/ui/badge"

interface DueDateBadgeProps {
  dueDate: string
  isDone: boolean
}

export function DueDateBadge({ dueDate, isDone }: DueDateBadgeProps) {
  const today = useToday()
  const level = isDone ? "later" : dueLevel(dueDate, today)
  const { tone, icon: LevelIcon } = DUE_LEVELS[level]

  return (
    <Hint label={`Due ${formatFullDay(dueDate)}`}>
      <Badge
        variant="ghost"
        data-due={level}
        className={cn(
          "px-1.5",
          level === "later"
            ? "px-0 text-muted-foreground hover:bg-transparent"
            : toneClasses(tone).badge
        )}
      >
        <LevelIcon />
        {dueLabel(dueDate, today, isDone)}
      </Badge>
    </Hint>
  )
}
