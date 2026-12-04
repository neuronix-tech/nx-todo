import { useState, type FormEvent } from "react"

import { addSubtask } from "@/features/tasks/services/add-subtask"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import { SubtaskRow } from "@/features/tasks/components/detail/subtask-row"
import { TaskSection } from "@/features/tasks/components/detail/task-section"
import { IconPlus } from "@tabler/icons-react"

export function TaskSubtasks({ task }: { task: Task }) {
  const [title, setTitle] = useState("")
  const { mutate } = useDesktopMutation((value: string) =>
    addSubtask(task.id, value)
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
    mutate(title)
    setTitle("")
  }

  return (
    <TaskSection title="Subtasks">
      {task.subtasks.length > 0 && (
        <ul className="-mx-1 flex flex-col">
          {task.subtasks.map((subtask) => (
            <SubtaskRow key={subtask.id} subtask={subtask} />
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit}>
        <label className="flex h-7 items-center gap-2 text-muted-foreground">
          <IconPlus className="size-4" />
          <input
            aria-label="New subtask"
            placeholder="Add a subtask"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
      </form>
    </TaskSection>
  )
}
