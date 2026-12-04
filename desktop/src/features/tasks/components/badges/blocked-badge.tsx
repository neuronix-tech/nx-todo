import { useTasks } from "@/features/tasks/queries/use-tasks"
import { openBlockers } from "@/features/tasks/utils/open-blockers"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { Task } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"
import { IconLock } from "@tabler/icons-react"

export function BlockedBadge({ task }: { task: Task }) {
  const { data: tasks = [] } = useTasks()
  const { data: statuses = [] } = useStatuses()
  const blockers = openBlockers(task, tasks, statuses)

  if (blockers.length === 0) return null

  return (
    <Hint
      label={`Blocked by ${blockers.map((blocker) => blocker.title).join(", ")}`}
    >
      <span className="flex items-center gap-1 text-[0.6875rem] text-red-600 dark:text-red-400">
        <IconLock className="size-3" />
        Blocked
      </span>
    </Hint>
  )
}
