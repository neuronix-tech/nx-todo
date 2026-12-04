import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { TaskCard } from "@/features/tasks/components/cards/task-card"
import { TaskContextMenu } from "@/features/tasks/components/menus/task-context-menu"

interface BoardCardProps {
  task: Task
  isDone: boolean
}

export function BoardCard({ task, isDone }: BoardCardProps) {
  const isFocused = useTaskFocusStore(
    (state) => state.focusedTaskId === task.id
  )
  const focusTask = useTaskFocusStore((state) => state.focusTask)
  const openTask = useTaskDialogStore((state) => state.openTask)
  const { setNodeRef, listeners, transform, transition, isDragging } =
    useSortable({ id: task.id })

  return (
    <TaskContextMenu task={task}>
      <div
        ref={setNodeRef}
        role="button"
        aria-label={task.title}
        data-task-id={task.id}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        className={cn(
          "shrink-0 [contain-intrinsic-size:auto_96px] [content-visibility:auto]",
          isDragging && "opacity-40"
        )}
        onClick={() => openTask(task.id)}
        onPointerMove={() => focusTask(task.id)}
        {...listeners}
      >
        <TaskCard task={task} isDone={isDone} isFocused={isFocused} />
      </div>
    </TaskContextMenu>
  )
}
