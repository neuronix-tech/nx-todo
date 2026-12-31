import type { ChangeEvent, KeyboardEvent } from "react"

import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import { useUnsavedTitleStore } from "@/features/tasks/store/unsaved-title-store"
import { useDraftUntilLeave } from "@/features/tasks/hooks/actions/use-draft-until-leave"
import type { Task } from "@/types/bindings/tasks"

import { AutosizeTextarea } from "@/components/forms/autosize-textarea"

interface TaskTitleProps {
  task: Task
  onSubmit: () => void
}

export function TaskTitle({ task, onSubmit }: TaskTitleProps) {
  const { mutate } = useChangeTasks()
  const keepUnsaved = useUnsavedTitleStore((state) => state.keep)
  const forgetUnsaved = useUnsavedTitleStore((state) => state.forget)
  const title = useDraftUntilLeave(task.title, {
    onSave: (value) =>
      mutate({ tasks: [task], change: { field: "title", value } }),
    onLeave: forgetUnsaved,
  })

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const value = event.target.value.replaceAll("\n", " ")
    title.setValue(value)
    keepUnsaved({ taskId: task.id, title: value })
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return
    event.preventDefault()
    title.leave()
    onSubmit()
  }

  return (
    <AutosizeTextarea
      aria-label="Title"
      value={title.value}
      className="text-xl font-semibold tracking-tight select-text"
      onChange={handleChange}
      onBlur={title.leave}
      onKeyDown={handleKeyDown}
    />
  )
}
