import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import { dueLevel } from "@/features/tasks/utils/due-level"
import { useToday } from "@/hooks/dates/use-today"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"
import { Badge } from "@/components/ui/badge"

const SHOWN_LEVELS = [
  { level: "late", label: "late" },
  { level: "today", label: "due today" },
  { level: "soon", label: "due soon" },
] as const

export function DueCounts({ tasks }: { tasks: Task[] }) {
  const today = useToday()
  const levels = tasks.flatMap((task) =>
    task.dueDate ? dueLevel(task.dueDate, today) : []
  )

  return SHOWN_LEVELS.map(({ level, label }) => {
    const count = levels.filter((current) => current === level).length
    const { tone } = DUE_LEVELS[level]
    if (count === 0) return null
    return (
      <Hint key={level} label={`${count} ${label}`}>
        <Badge
          variant="ghost"
          aria-label={`${count} ${label}`}
          className={cn(
            "min-w-5 shrink-0 px-1 font-semibold tabular-nums",
            toneClasses(tone).badge
          )}
        >
          {count}
        </Badge>
      </Hint>
    )
  })
}
