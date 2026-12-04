import type { useTaskPage } from "@/features/tasks/hooks/use-task-page"
import { useDeleteTask } from "@/features/tasks/queries/use-delete-task"
import type { Task } from "@/types/bindings/tasks"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import {
  IconArrowDown,
  IconArrowUp,
  IconTrash,
  IconX,
} from "@tabler/icons-react"

interface TaskPageActionsProps {
  task: Task
  page: ReturnType<typeof useTaskPage>
}

export function TaskPageActions({ task, page }: TaskPageActionsProps) {
  const { mutate: remove } = useDeleteTask()

  function handleDelete() {
    page.closeTask()
    remove(task)
  }

  return (
    <div className="flex items-center gap-1">
      {page.position && (
        <>
          <span className="px-1.5 text-xs text-muted-foreground tabular-nums">
            {page.position}
          </span>
          <Hint
            label={
              page.openPrevious ? "Previous task" : "This is the first task"
            }
            shortcut={page.openPrevious && "⌘↑"}
          >
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Previous task"
              aria-disabled={!page.openPrevious}
              className="aria-disabled:opacity-50"
              onClick={page.openPrevious}
            >
              <IconArrowUp />
            </Button>
          </Hint>
          <Hint
            label={page.openNext ? "Next task" : "This is the last task"}
            shortcut={page.openNext && "⌘↓"}
          >
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Next task"
              aria-disabled={!page.openNext}
              className="aria-disabled:opacity-50"
              onClick={page.openNext}
            >
              <IconArrowDown />
            </Button>
          </Hint>
        </>
      )}
      <Hint label="Delete task">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Delete task"
          onClick={handleDelete}
        >
          <IconTrash />
        </Button>
      </Hint>
      <Hint label="Close task" shortcut="Esc">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Close task"
          onClick={page.closeTask}
        >
          <IconX />
        </Button>
      </Hint>
    </div>
  )
}
