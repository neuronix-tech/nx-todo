import { memo, type ComponentType } from "react"
import { useDraggable } from "@dnd-kit/core"

import { useTaskMark } from "@/features/tasks/hooks/layout/use-task-mark"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { DropLine } from "@/features/tasks/components/drag/drop-line"
import { PlaceMark } from "@/features/tasks/components/motion/place-mark"
import { SelectBox } from "@/features/tasks/components/selection/select-box"

export interface TaskRowContentProps {
  task: Task
  isDone: boolean
}

interface TaskRowFrameProps extends TaskRowContentProps {
  role: "button" | "row"
  previousId?: string
  nextId?: string
  Content: ComponentType<TaskRowContentProps>
}

export const TaskRowFrame = memo(function TaskRowFrame({
  task,
  isDone,
  role,
  previousId,
  nextId,
  Content,
}: TaskRowFrameProps) {
  const mark = useTaskMark(task.id, { previousId, nextId })
  const { setNodeRef, listeners } = useDraggable({ id: task.id })

  return (
    <div
      ref={setNodeRef}
      role={role}
      aria-label={task.title}
      {...mark}
      {...listeners}
      className={cn(
        "group/task relative isolate flex h-9 items-center rounded-lg pr-3 text-xs transition-[background-color] duration-150 has-data-[slot=drop-line]:z-20",
        "data-highlighted:bg-row-highlight data-highlighted:duration-0",
        "data-selected:bg-row-selected data-selected:data-highlighted:bg-row-selected-highlight",
        "data-joins-next:rounded-b-none data-joins-previous:rounded-t-none",
        "data-dragged:opacity-40 data-outlined:inset-ring data-outlined:inset-ring-row-outline"
      )}
    >
      <PlaceMark />
      <SelectBox task={task} className="h-full w-7" />
      <Content task={task} isDone={isDone} />
      <DropLine taskId={task.id} />
    </div>
  )
})
