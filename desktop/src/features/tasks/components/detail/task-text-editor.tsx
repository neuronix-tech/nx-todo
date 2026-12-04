import { useChangeText } from "@/features/tasks/queries/use-change-text"
import type { TextField } from "@/features/tasks/types/text-field"
import type { Task, TaskText } from "@/types/bindings/tasks"

import { MarkdownEditor } from "@/features/editor/components/markdown-editor"

interface TaskTextEditorProps {
  task: Task
  text: TaskText
  field: TextField
  label: string
  placeholder: string
}

export function TaskTextEditor({
  task,
  text,
  field,
  label,
  placeholder,
}: TaskTextEditorProps) {
  const { mutate, isPending, isError, startSession } = useChangeText(
    task,
    field
  )

  return (
    <MarkdownEditor
      taskId={task.id}
      label={label}
      placeholder={placeholder}
      value={text[field]}
      isSaving={isPending}
      hasFailed={isError}
      onSave={mutate}
      onLeave={startSession}
    />
  )
}
