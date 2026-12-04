import { useDraggable } from "@dnd-kit/core"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TruncatedText } from "@/components/data-display/truncated-text"
import { TaskContextMenu } from "@/features/tasks/components/menus/task-context-menu"

export function CalendarTask({ task }: { task: Task }) {
  const { data: statuses = [] } = useStatuses()
  const isFocused = useTaskFocusStore(
    (state) => state.focusedTaskId === task.id
  )
  const focusTask = useTaskFocusStore((state) => state.focusTask)
  const openTask = useTaskDialogStore((state) => state.openTask)
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id })
  const status = statuses.find((current) => current.id === task.statusId)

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
          status?.category === "done" && "text-muted-foreground",
          isDragging && "opacity-40"
        )}
        {...listeners}
      >
        <ToneDot color={status?.color ?? "zinc"} className="size-1.5" />
        <TruncatedText text={task.title} />
      </div>
    </TaskContextMenu>
  )
}
