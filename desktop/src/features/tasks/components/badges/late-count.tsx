import { dueLevel } from "@/features/tasks/utils/due-level"
import { useToday } from "@/hooks/dates/use-today"
import { toneClasses } from "@/lib/colors/tones"
import type { Task } from "@/types/bindings/tasks"

import { Badge } from "@/components/ui/badge"

export function LateCount({ tasks }: { tasks: Task[] }) {
  const today = useToday()
  const count = tasks.filter(
    (task) => task.dueDate && dueLevel(task.dueDate, today) === "late"
  ).length

  if (count === 0) return null

  return (
    <Badge variant="ghost" className={toneClasses("red").badge}>
      {count} late
    </Badge>
  )
}
