import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"

import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TaskListItem } from "@/features/tasks/components/list/task-list-item"

interface TaskListGroupProps {
  status: Status
  tasks: Task[]
  isTarget: boolean
}

export function TaskListGroup({ status, tasks, isTarget }: TaskListGroupProps) {
  const { setNodeRef } = useDroppable({ id: status.id })

  return (
    <section
      ref={setNodeRef}
      aria-label={status.name}
      data-drop-target={isTarget || undefined}
      className={cn(
        "rounded-lg transition-colors",
        isTarget && "bg-accent ring-2 ring-ring/60 ring-inset"
      )}
    >
      <header
        className={cn(
          "sticky top-0 z-10 flex h-8 items-center gap-2 rounded-md px-3 text-xs font-medium",
          isTarget ? "bg-transparent" : "bg-muted"
        )}
      >
        <ToneDot color={status.color} />
        {status.name}
        <span className="font-normal text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
      </header>
      <SortableContext items={tasks} strategy={verticalListSortingStrategy}>
        {tasks.map((task) => (
          <TaskListItem key={task.id} task={task} isDone={isFinished(status)} />
        ))}
      </SortableContext>
    </section>
  )
}
