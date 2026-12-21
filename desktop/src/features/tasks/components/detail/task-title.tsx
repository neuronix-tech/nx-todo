import type { KeyboardEvent } from "react"

import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { useDraftValue } from "@/hooks/forms/use-draft-value"
import type { Task } from "@/types/bindings/tasks"

import { AutosizeTextarea } from "@/components/forms/autosize-textarea"

interface TaskTitleProps {
  task: Task
  onSubmit: () => void
}

export function TaskTitle({ task, onSubmit }: TaskTitleProps) {
  const { mutate } = useChangeTasks()
  const title = useDraftValue(task.title, (value) => {
    if (value.trim())
      mutate({ tasks: [task], change: { field: "title", value } })
  })

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter") return
    event.preventDefault()
    onSubmit()
  }

  return (
    <AutosizeTextarea
      aria-label="Title"
      value={title.value}
      className="text-xl font-semibold tracking-tight select-text"
      onChange={(event) =>
        title.setValue(event.target.value.replaceAll("\n", " "))
      }
      onBlur={title.flush}
      onKeyDown={handleKeyDown}
    />
  )
}
