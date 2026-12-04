import { DndContext, DragOverlay } from "@dnd-kit/core"

import { useStatusDrag } from "@/features/tasks/hooks/use-status-drag"
import { useTaskNavigation } from "@/features/tasks/hooks/use-task-navigation"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { BoardColumn } from "@/features/tasks/components/board/board-column"
import { TaskCard } from "@/features/tasks/components/cards/task-card"

interface TaskBoardProps {
  tasks: Task[]
  statuses: Status[]
}

export function TaskBoard({ tasks, statuses }: TaskBoardProps) {
  const { groups, draggedTask, dragProps } = useStatusDrag(tasks, statuses)
  useTaskNavigation(groups.map((group) => group.tasks))

  return (
    <DndContext {...dragProps}>
      <div className="flex min-h-0 flex-1 gap-2 overflow-x-auto px-3 pt-1">
        {groups.map((group) => (
          <BoardColumn
            key={group.status.id}
            status={group.status}
            tasks={group.tasks}
            isAlone={groups.length === 1}
            isTarget={group.isTarget}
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
