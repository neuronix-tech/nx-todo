import type { Subtask } from "@/types/bindings/tasks"

import { IconListCheck } from "@tabler/icons-react"

export function SubtaskProgress({ subtasks }: { subtasks: Subtask[] }) {
  const done = subtasks.filter((subtask) => subtask.isDone).length
  return (
    <span className="flex items-center gap-1 text-[0.6875rem] text-muted-foreground tabular-nums">
      <IconListCheck className="size-3" />
      {done}/{subtasks.length}
    </span>
  )
}
