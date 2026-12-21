import { useState } from "react"
import { useDroppable } from "@dnd-kit/core"

import { useViewKey } from "@/features/views/hooks/use-view-key"
import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"

import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { CalendarTask } from "@/features/tasks/components/calendar/calendar-task"

export const UNSCHEDULED_ID = "unscheduled"

export function UnscheduledTasks({ tasks }: { tasks: Task[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: UNSCHEDULED_ID })
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  useRememberedScroll(scroller, `${useViewKey()}:calendar:${UNSCHEDULED_ID}`)

  return (
    <section
      ref={setNodeRef}
      aria-label="No due date"
      className={cn(
        "flex w-56 shrink-0 flex-col border-l",
        isOver && "bg-muted"
      )}
    >
      <header className="flex h-9 shrink-0 items-center gap-2 border-b px-3 text-xs font-medium">
        No due date
        <span className="font-normal text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
      </header>
      <div
        ref={setScroller}
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2"
      >
        {tasks.map((task) => (
          <CalendarTask key={task.id} task={task} />
        ))}
      </div>
    </section>
  )
}
