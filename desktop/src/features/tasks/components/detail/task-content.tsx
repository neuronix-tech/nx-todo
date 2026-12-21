import { useEffect, useRef, useState } from "react"

import { useTaskText } from "@/features/tasks/queries/use-task-text"
import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"
import type { Task } from "@/types/bindings/tasks"

import { TaskAlarms } from "@/features/alarms/components/detail/task-alarms"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"
import { OtherDescription } from "@/features/tasks/components/detail/other-description"
import { TaskActivity } from "@/features/tasks/components/detail/task-activity"
import { TaskLinks } from "@/features/tasks/components/detail/task-links"
import { TaskProperties } from "@/features/tasks/components/detail/task-properties"
import { TaskSection } from "@/features/tasks/components/detail/task-section"
import { TaskSubtasks } from "@/features/tasks/components/detail/task-subtasks"
import { TaskTextEditor } from "@/features/tasks/components/detail/task-text-editor"
import { TaskTitle } from "@/features/tasks/components/detail/task-title"

export function TaskContent({ task }: { task: Task }) {
  const { data: text } = useTaskText(task.id)
  const [page, setPage] = useState<HTMLDivElement | null>(null)
  const description = useRef<HTMLDivElement>(null)
  useRememberedScroll(page, `task:${task.id}`)

  useEffect(() => {
    page?.focus()
  }, [page])

  function focusDescription() {
    description.current
      ?.querySelector<HTMLElement>("[contenteditable]")
      ?.focus()
  }

  return (
    <div
      ref={setPage}
      tabIndex={-1}
      className="min-h-0 flex-1 overflow-y-auto outline-none"
    >
      <div className="flex w-full items-start gap-10 px-8 py-8">
        <article className="flex min-w-0 flex-1 flex-col gap-8">
          <div ref={description} className="flex flex-col gap-4">
            <div className="flex items-start gap-2.5">
              <TaskProjectIcon task={task} className="mt-1 size-5" />
              <TaskTitle task={task} onSubmit={focusDescription} />
            </div>
            {text?.otherDescription && (
              <OtherDescription task={task} other={text.otherDescription} />
            )}
            {text && (
              <TaskTextEditor
                task={task}
                text={text}
                field="description"
                label="Description"
                placeholder="Add a description, or press / for options..."
              />
            )}
          </div>
          <TaskSubtasks task={task} />
          <TaskAlarms task={task} />
          <TaskLinks task={task} />
          <TaskSection title="Notes">
            {text && (
              <TaskTextEditor
                task={task}
                text={text}
                field="notes"
                label="Notes"
                placeholder="Write private notes..."
              />
            )}
          </TaskSection>
          <TaskActivity taskId={task.id} />
        </article>
        <aside
          aria-label="Properties"
          className="sticky top-8 w-64 shrink-0 rounded-lg border bg-card p-3"
        >
          <TaskProperties task={task} />
        </aside>
      </div>
    </div>
  )
}
