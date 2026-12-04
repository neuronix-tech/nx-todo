import { useTaskNavigation } from "@/features/tasks/hooks/use-task-navigation"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TaskRow } from "@/features/tasks/components/list/task-row"

interface TaskListProps {
  tasks: Task[]
  statuses: Status[]
}

export function TaskList({ tasks, statuses }: TaskListProps) {
  const groups = statuses
    .map((status) => ({
      status,
      tasks: tasks.filter((task) => task.statusId === status.id),
    }))
    .filter((group) => group.tasks.length > 0)
  useTaskNavigation([groups.flatMap((group) => group.tasks)])

  return (
    <div className="min-h-0 flex-1 overflow-y-auto pb-8">
      {groups.map((group) => (
        <section key={group.status.id} aria-label={group.status.name}>
          <header className="sticky top-0 z-10 flex h-8 items-center gap-2 border-b bg-muted px-4 text-xs font-medium">
            <ToneDot color={group.status.color} />
            {group.status.name}
            <span className="font-normal text-muted-foreground tabular-nums">
              {group.tasks.length}
            </span>
          </header>
          {group.tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              isDone={isFinished(group.status)}
            />
          ))}
        </section>
      ))}
    </div>
  )
}
