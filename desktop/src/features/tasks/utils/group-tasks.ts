import type { TaskGroup } from "@/features/tasks/types/task-group"
import { isFinished } from "@/features/workflow/utils/finished-status-ids"
import type { Task } from "@/types/bindings/tasks"
import type { Status } from "@/types/bindings/workflow"

interface Grouping {
  tasks: Task[]
  statuses: Status[]
  olderCounts: Map<string, number>
  collapsedIds: string[]
  sortGroup: ((tasks: Task[]) => Task[]) | null
}

function finishedAt({ completedAt, updatedAt }: Task): string {
  return completedAt ?? updatedAt
}

function byRecent(tasks: Task[]): Task[] {
  return tasks.toSorted((first, second) =>
    finishedAt(second).localeCompare(finishedAt(first))
  )
}

export function groupTasks({
  tasks,
  statuses,
  olderCounts,
  collapsedIds,
  sortGroup,
}: Grouping): TaskGroup[] {
  const byStatus = new Map<string, Task[]>(statuses.map(({ id }) => [id, []]))
  for (const task of tasks) byStatus.get(task.statusId)?.push(task)

  return statuses.map((status) => {
    const own = byStatus.get(status.id) ?? []
    const isRecentFirst = isFinished(status) && sortGroup === null
    const ordered = sortGroup?.(own) ?? (isRecentFirst ? byRecent(own) : own)
    return {
      status,
      tasks: ordered,
      olderCount: olderCounts.get(status.id) ?? 0,
      isCollapsed: collapsedIds.includes(status.id),
      isRecentFirst,
    }
  })
}
