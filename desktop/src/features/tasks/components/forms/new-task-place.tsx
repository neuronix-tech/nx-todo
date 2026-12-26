import { useWatch, type Control } from "react-hook-form"

import { useNewTaskPlace } from "@/features/tasks/queries/use-new-task-place"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { NewTask } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"

export function NewTaskPlace({ control }: { control: Control<NewTask> }) {
  const [statusId, priority, dueDate] = useWatch({
    control,
    name: ["statusId", "priority", "dueDate"],
  })
  const { data: place } = useNewTaskPlace({ statusId, priority, dueDate })
  const { data: statuses = [] } = useStatuses()
  const status = statuses.find(({ id }) => id === place?.statusId)

  if (!place || !status) return null

  const { isFirst, titleBelow } = place

  return (
    <Hint label="New tasks are placed by priority, then by due date. You can move them later.">
      <p
        role="status"
        className="mr-auto flex min-w-0 text-xs text-muted-foreground"
      >
        {isFirst || titleBelow === null ? (
          <span className="truncate">
            This task will be {isFirst ? "first" : "last"} in {status.name}.
          </span>
        ) : (
          <>
            <span className="shrink-0 whitespace-pre">
              This task will go above{" "}
            </span>
            <span className="truncate text-foreground">“{titleBelow}”</span>
            <span className="shrink-0 whitespace-pre"> in {status.name}.</span>
          </>
        )}
      </p>
    </Hint>
  )
}
