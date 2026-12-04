import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { finishedStatusIds } from "@/features/workflow/utils/finished-status-ids"

import { DueCounts } from "@/features/tasks/components/badges/due-counts"

export function ProjectCounts({ projectId }: { projectId: string }) {
  const { data: tasks = [] } = useTasks()
  const { data: statuses = [] } = useStatuses()
  const finished = finishedStatusIds(statuses)
  const open = tasks.filter(
    (task) => task.projectId === projectId && !finished.has(task.statusId)
  )

  return (
    <div className="flex shrink-0 items-center gap-1.5 pr-2">
      <DueCounts tasks={open} />
      <span className="text-muted-foreground tabular-nums">
        {open.length} open
      </span>
    </div>
  )
}
