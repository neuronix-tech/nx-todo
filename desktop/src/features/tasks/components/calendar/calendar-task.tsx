import { useDraggable } from "@dnd-kit/core"

import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import { dueLevel } from "@/features/tasks/utils/due-level"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"
import { useToday } from "@/hooks/dates/use-today"
import { toneClasses } from "@/lib/colors/tones"
import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TruncatedText } from "@/components/data-display/truncated-text"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"
import { TaskContextMenu } from "@/features/tasks/components/menus/task-context-menu"

export function CalendarTask({ task }: { task: Task }) {
  const today = useToday()
  const { data: statuses = [] } = useStatuses()
  const isFocused = useTaskFocusStore(
    (state) => state.focusedTaskId === task.id
  )
  const focusTask = useTaskFocusStore((state) => state.focusTask)
  const { openTask } = useOpenTask()
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id })
  const status = statuses.find((current) => current.id === task.statusId)

  const isFinished = finishedStatusIds(statuses).has(task.statusId)
  const level =
    task.dueDate && !isFinished ? dueLevel(task.dueDate, today) : "later"
  const { tone, icon: LevelIcon } = DUE_LEVELS[level]

  return (
    <TaskContextMenu task={task}>
      <div
        ref={setNodeRef}
        role="button"
        aria-label={task.title}
        data-task-id={task.id}
        onClick={() => openTask(task.id)}
        onPointerMove={() => focusTask(task.id)}
        className={cn(
          "flex h-6 shrink-0 items-center gap-1.5 rounded-md border bg-card px-1.5 text-[0.6875rem]",
          isFocused && "border-ring",
          isFinished && "text-muted-foreground",
          isDragging && "opacity-40"
        )}
        {...listeners}
      >
        <ToneDot color={status?.color ?? "zinc"} className="size-1.5" />
        <TaskProjectIcon task={task} className="size-3" />
        <TruncatedText text={task.title} />
        {level !== "later" && (
          <LevelIcon
            data-due={level}
            className={cn("ml-auto size-3 shrink-0", toneClasses(tone).text)}
          />
        )}
      </div>
    </TaskContextMenu>
  )
}
