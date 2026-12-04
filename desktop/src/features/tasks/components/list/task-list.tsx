import { DndContext, DragOverlay } from "@dnd-kit/core"

import { useStatusDrag } from "@/features/tasks/hooks/use-status-drag"
import { useTaskNavigation } from "@/features/tasks/hooks/use-task-navigation"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { TaskListGroup } from "@/features/tasks/components/list/task-list-group"
import { TaskRow } from "@/features/tasks/components/list/task-row"

interface TaskListProps {
  tasks: Task[]
  statuses: Status[]
}

export function TaskList({ tasks, statuses }: TaskListProps) {
  const { groups, draggedTask, dragProps } = useStatusDrag(tasks, statuses)
  useTaskNavigation([groups.flatMap((group) => group.tasks)])

  return (
    <DndContext {...dragProps}>
      <div className="min-h-0 flex-1 overflow-y-auto px-1 pb-8">
        {groups.map((group) => (
          <TaskListGroup
            key={group.status.id}
            status={group.status}
            tasks={group.tasks}
            isTarget={group.isTarget}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {draggedTask && (
          <div className="rounded-lg border bg-card shadow-lg">
            <TaskRow task={draggedTask} isDone={false} isFocused={false} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
