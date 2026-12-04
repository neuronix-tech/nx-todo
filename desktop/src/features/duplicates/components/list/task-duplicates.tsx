import { useDuplicates } from "@/features/duplicates/queries/use-duplicates"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import type { Task } from "@/types/bindings/tasks"

import { DuplicateRow } from "@/features/duplicates/components/list/duplicate-row"

export function TaskDuplicates({ task }: { task: Task }) {
  const { data: duplicates = [] } = useDuplicates()
  const { data: tasks = [] } = useTasks()
  const found = duplicates.flatMap((duplicate) => {
    const { firstId, secondId } = duplicate
    if (firstId !== task.id && secondId !== task.id) return []
    const otherId = firstId === task.id ? secondId : firstId
    const other = tasks.find(({ id }) => id === otherId)
    return other ? [{ duplicate, other }] : []
  })

  if (found.length === 0) return null

  return (
    <ul aria-label="Possible duplicates" className="flex flex-col gap-1">
      {found.map(({ duplicate, other }) => (
        <DuplicateRow
          key={duplicate.resourceId}
          duplicate={duplicate}
          task={task}
          other={other}
        />
      ))}
    </ul>
  )
}
