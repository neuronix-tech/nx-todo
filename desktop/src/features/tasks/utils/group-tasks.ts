import type { TaskGroup } from "@/features/tasks/types/task-group"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

interface Grouping {
  tasks: Task[]
  statuses: Status[]
  olderCounts: Map<string, number>
  collapsedIds: string[]
}

export function groupTasks({
  tasks,
  statuses,
  olderCounts,
  collapsedIds,
}: Grouping): TaskGroup[] {
  const byStatus = new Map<string, Task[]>(statuses.map(({ id }) => [id, []]))
  for (const task of tasks) byStatus.get(task.statusId)?.push(task)

  return statuses.map((status) => ({
    status,
    tasks: byStatus.get(status.id) ?? [],
    olderCount: olderCounts.get(status.id) ?? 0,
    isCollapsed: collapsedIds.includes(status.id),
  }))
}
