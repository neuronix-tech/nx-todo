import { memo } from "react"
import { useDraggable } from "@dnd-kit/core"

import { useTaskMark } from "@/features/tasks/hooks/layout/use-task-mark"
import type { Task } from "@/types/bindings/tasks"

import { TaskCard } from "@/features/tasks/components/cards/task-card"
import { DropLine } from "@/features/tasks/components/drag/drop-line"

interface BoardTaskProps {
  task: Task
  isDone: boolean
  isInGrid: boolean
}

export const BoardTask = memo(function BoardTask({
  task,
  isDone,
  isInGrid,
}: BoardTaskProps) {
  const mark = useTaskMark(task.id)
  const { setNodeRef, listeners } = useDraggable({ id: task.id })

  return (
    <div
      ref={setNodeRef}
      role="button"
      aria-label={task.title}
      {...mark}
      {...listeners}
      className="group/task relative min-w-0 rounded-lg data-dragged:opacity-40"
    >
      <TaskCard task={task} isDone={isDone} />
      <DropLine taskId={task.id} isVertical={isInGrid} />
    </div>
  )
})
