import { Link } from "react-router"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"

import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { IconChecklist } from "@tabler/icons-react"

export function EmptyBoard() {
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const { scope, isDailyPriorities } = useTaskListPage()
  const newTaskKeys = useShortcutLabel("newTask")

  const newTask = (
    <Button onClick={() => openCreate(defaults)}>
      New task
      <Kbd className="bg-primary-foreground/15 text-primary-foreground">
        {newTaskKeys}
      </Kbd>
    </Button>
  )

  if (scope?.work) {
    return (
      <NoDataEmptyState
        icon={<IconChecklist />}
        title="Nothing to review"
        description="Open tasks with a merged pull request and a deleted worktree come here."
      />
    )
  }

  if (isDailyPriorities) {
    return (
      <NoDataEmptyState
        icon={<IconChecklist />}
        title="Nothing is due or urgent"
        description="Late and urgent tasks, and tasks due today or tomorrow, come here."
        action={newTask}
      />
    )
  }

  return (
    <NoDataEmptyState
      icon={<IconChecklist />}
      title="You have no tasks here"
      description="Create your first task, or connect an app to import your existing work."
      action={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/integrations" />}
          >
            Connect apps
          </Button>
          {newTask}
        </div>
      }
    />
  )
}
