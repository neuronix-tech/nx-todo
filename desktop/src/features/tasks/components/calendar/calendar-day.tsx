import { useState } from "react"
import { useDroppable } from "@dnd-kit/core"
import { isSameMonth, isToday } from "date-fns"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { useViewKey } from "@/features/views/hooks/use-view-key"
import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"
import { toDateKey } from "@/lib/format/dates"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { CalendarTask } from "@/features/tasks/components/calendar/calendar-task"
import { IconPlus } from "@tabler/icons-react"

interface CalendarDayProps {
  date: Date
  month: Date
  tasks: Task[]
}

export function CalendarDay({ date, month, tasks }: CalendarDayProps) {
  const dueDate = toDateKey(date)
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const { setNodeRef, isOver } = useDroppable({ id: dueDate })
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  useRememberedScroll(scroller, `${useViewKey()}:calendar:${dueDate}`)

  return (
    <div
      ref={setNodeRef}
      aria-label={date.toDateString()}
      className={cn(
        "group flex min-h-24 min-w-0 flex-col gap-1 border-r border-b p-1.5",
        !isSameMonth(date, month) && "bg-muted/30 text-muted-foreground",
        isOver && "bg-muted"
      )}
    >
      <div className="flex h-5 shrink-0 items-center justify-between">
        <span
          className={cn(
            "flex size-5 items-center justify-center rounded-full text-[0.6875rem] tabular-nums",
            isToday(date) && "bg-primary font-medium text-primary-foreground"
          )}
        >
          {date.getDate()}
        </span>
        <Hint label="New task on this day">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="New task on this day"
            className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            onClick={() => openCreate({ ...defaults, dueDate })}
          >
            <IconPlus />
          </Button>
        </Hint>
      </div>
      <div
        ref={setScroller}
        className="no-scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto"
      >
        {tasks.map((task) => (
          <CalendarTask key={task.id} task={task} />
        ))}
      </div>
    </div>
  )
}
