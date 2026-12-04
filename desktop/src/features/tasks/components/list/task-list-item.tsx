import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { TaskRow } from "@/features/tasks/components/list/task-row"
import { TaskContextMenu } from "@/features/tasks/components/menus/task-context-menu"

interface TaskListItemProps {
  task: Task
  isDone: boolean
}

export function TaskListItem({ task, isDone }: TaskListItemProps) {
  const isFocused = useTaskFocusStore(
    (state) => state.focusedTaskId === task.id
  )
  const focusTask = useTaskFocusStore((state) => state.focusTask)
  const { openTask } = useOpenTask()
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
          isDragging &&
            "rounded-md bg-background ring-2 ring-ring ring-inset *:opacity-40"
        )}
        onClick={() => openTask(task.id)}
        onPointerMove={() => focusTask(task.id)}
        {...listeners}
      >
        <TaskRow task={task} isDone={isDone} isFocused={isFocused} />
      </div>
    </TaskContextMenu>
  )
}
