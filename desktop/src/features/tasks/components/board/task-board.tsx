import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"

import { useBoardDrag } from "@/features/tasks/hooks/use-board-drag"
import { useTaskNavigation } from "@/features/tasks/hooks/use-task-navigation"
import { detectDropTarget } from "@/features/tasks/utils/detect-drop-target"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { BoardColumn } from "@/features/tasks/components/board/board-column"
import { TaskCard } from "@/features/tasks/components/cards/task-card"

const DRAG_DISTANCE_PX = 5

interface TaskBoardProps {
  tasks: Task[]
  statuses: Status[]
}

export function TaskBoard({ tasks, statuses }: TaskBoardProps) {
  const { shownTasks, draggedTask, handlers } = useBoardDrag(tasks, statuses)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_DISTANCE_PX },
    })
  )
  const columns = statuses.map((status) => ({
    status,
    tasks: shownTasks.filter((task) => task.statusId === status.id),
  }))
  useTaskNavigation(columns.map((column) => column.tasks))

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectDropTarget}
      {...handlers}
    >
      <div className="flex min-h-0 flex-1 gap-2 overflow-x-auto px-3 pt-1">
        {columns.map((column) => (
          <BoardColumn
            key={column.status.id}
            status={column.status}
            tasks={column.tasks}
            isAlone={columns.length === 1}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {draggedTask && (
          <TaskCard task={draggedTask} isDone={false} isDragging />
        )}
      </DragOverlay>
    </DndContext>
  )
}
