import { useDraggable } from "@dnd-kit/core"

import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import { dueLevel } from "@/features/tasks/utils/due-level"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"
import { toneClasses } from "@/lib/colors/tones"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { PlaceMark } from "@/features/tasks/components/motion/place-mark"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"

export function CalendarTask({ task }: { task: Task }) {
  const today = useToday()
  const { data: statuses = [] } = useStatuses()
  const isFocused = useTaskFocusStore(
    (state) => state.focusedTaskId === task.id
  )
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id })
  const status = statuses.find((current) => current.id === task.statusId)

  const isFinished = finishedStatusIds(statuses).has(task.statusId)
  const level =
    task.dueDate && !isFinished ? dueLevel(task.dueDate, today) : "later"
  const { tone, icon: LevelIcon } = DUE_LEVELS[level]

  return (
    <div
      ref={setNodeRef}
      role="button"
      aria-label={task.title}
      data-task-id={task.id}
      className={cn(
        "relative isolate flex h-6 shrink-0 items-center gap-1.5 rounded-md border bg-card px-1.5 text-[0.6875rem]",
        isFocused && "border-ring",
        isFinished && "text-muted-foreground",
        isDragging && "opacity-40"
      )}
      {...listeners}
    >
      <PlaceMark className="-inset-px" />
      <StatusIcon status={status} className="size-3" />
      <TaskProjectIcon task={task} className="size-3" />
      <TruncatedText text={task.title} />
      {level !== "later" && (
        <LevelIcon
          data-due={level}
          className={cn("ml-auto size-3 shrink-0", toneClasses(tone).text)}
        />
      )}
    </div>
  )
}
