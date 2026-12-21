import { useTask } from "@/features/tasks/hooks/reading/use-task"
import { useTaskDragStore } from "@/features/tasks/store/task-drag-store"
import { taskCode } from "@/features/tasks/utils/task-code"

import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"

const LAYERS = ["top-2 right-2 left-2", "top-1 right-1 left-1"]

export function DragStack() {
  const draggedIds = useTaskDragStore((state) => state.draggedIds)
  const task = useTask([...draggedIds][0] ?? null)
  const count = draggedIds.size

  if (!task) return null

  return (
    <div data-drag-stack className="relative w-72">
      {LAYERS.slice(Math.max(0, LAYERS.length + 1 - count)).map((place) => (
        <span
          key={place}
          className={`absolute h-full rounded-lg border bg-card shadow-xs ${place}`}
        />
      ))}
      <div className="relative flex h-9 items-center gap-2 rounded-lg border bg-card px-3 text-xs shadow-lg">
        <PriorityIcon priority={task.priority} />
        <span className="shrink-0 font-mono text-[0.6875rem] text-muted-foreground">
          {taskCode(task)}
        </span>
        <span className="truncate font-medium">{task.title}</span>
      </div>
      {count > 1 && (
        <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-selection px-1.5 text-[0.6875rem] font-medium text-white tabular-nums">
          {count}
        </span>
      )}
    </div>
  )
}
