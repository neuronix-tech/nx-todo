import { useChangeTask } from "@/features/tasks/queries/use-change-task"
import { useDraftValue } from "@/hooks/forms/use-draft-value"
import type { Task } from "@/types/bindings/tasks"

import { AutosizeTextarea } from "@/components/forms/autosize-textarea"

export function TaskText({ task }: { task: Task }) {
  const { mutate } = useChangeTask()
  const title = useDraftValue(task.title, (value) => {
    if (value.trim()) mutate({ task, change: { field: "title", value } })
  })
  const description = useDraftValue(task.description, (value) =>
    mutate({ task, change: { field: "description", value } })
  )

  return (
    <div className="flex flex-col gap-2">
      <AutosizeTextarea
        aria-label="Title"
        value={title.value}
        className="text-base font-semibold"
        onChange={(event) =>
          title.setValue(event.target.value.replaceAll("\n", " "))
        }
        onBlur={title.flush}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur()
        }}
      />
      <AutosizeTextarea
        aria-label="Description"
        placeholder="Add notes..."
        value={description.value}
        className="text-xs/relaxed"
        onChange={(event) => description.setValue(event.target.value)}
        onBlur={description.flush}
      />
    </div>
  )
}
