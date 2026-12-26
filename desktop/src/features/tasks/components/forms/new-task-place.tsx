import { useWatch, type Control } from "react-hook-form"

import { useNewTaskPlace } from "@/features/tasks/queries/use-new-task-place"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { NewTask } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"
import { TruncatedText } from "@/components/data-display/truncated-text"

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
  const isAbove = !isFirst && titleBelow !== null
  const start = isAbove
    ? "This task will go above"
    : `This task will be ${isFirst ? "first" : "last"}`

  return (
    <p
      role="status"
      className="mr-auto flex min-w-0 gap-1 text-xs whitespace-nowrap text-muted-foreground"
    >
      <Hint label="New tasks are placed by priority, then by due date. You can move them later.">
        <span className="shrink-0">{start}</span>
      </Hint>{" "}
      {isAbove && (
        <TruncatedText text={`“${titleBelow}”`} className="text-foreground" />
      )}{" "}
      <span className="shrink-0">in</span>{" "}
      <TruncatedText
        text={`${status.name}.`}
        className={isAbove ? "max-w-32 shrink-0" : undefined}
      />
    </p>
  )
}
