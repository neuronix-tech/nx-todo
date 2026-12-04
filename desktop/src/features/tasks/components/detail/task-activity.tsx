import { useActivity } from "@/features/tasks/queries/use-activity"
import { formatRelativeTime } from "@/lib/format/dates"

import { TaskSection } from "@/features/tasks/components/detail/task-section"

export function TaskActivity({ taskId }: { taskId: string }) {
  const { data: entries = [] } = useActivity(taskId)

  return (
    <TaskSection title="Activity">
      <ul className="flex flex-col gap-1.5">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="flex items-start justify-between gap-4 text-xs text-muted-foreground"
          >
            <span className="min-w-0 break-words">
              <span className="font-medium text-foreground">{entry.actor}</span>{" "}
              {entry.message}
            </span>
            <time className="shrink-0">
              {formatRelativeTime(entry.createdAt)}
            </time>
          </li>
        ))}
      </ul>
    </TaskSection>
  )
}
