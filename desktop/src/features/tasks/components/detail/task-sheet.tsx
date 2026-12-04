import { useTask } from "@/features/tasks/hooks/use-task"
import { useDeleteTask } from "@/features/tasks/queries/use-delete-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { taskCode } from "@/features/tasks/utils/task-code"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { AppSheet } from "@/components/dialogs/app-sheet"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { RenameResourceDialog } from "@/features/resources/components/dialogs/rename-resource-dialog"
import { TaskActivity } from "@/features/tasks/components/detail/task-activity"
import { TaskLinks } from "@/features/tasks/components/detail/task-links"
import { TaskProperties } from "@/features/tasks/components/detail/task-properties"
import { TaskSubtasks } from "@/features/tasks/components/detail/task-subtasks"
import { TaskText } from "@/features/tasks/components/detail/task-text"
import { IconTrash } from "@tabler/icons-react"

export function TaskSheet() {
  const openTaskId = useTaskDialogStore((state) => state.openTaskId)
  const openTask = useTaskDialogStore((state) => state.openTask)
  const closeTask = useTaskDialogStore((state) => state.closeTask)
  const order = useTaskFocusStore((state) => state.columns).flat()
  const openedTask = useTask(openTaskId)
  const task = useLastPresent(openedTask)
  const { mutate: remove } = useDeleteTask()
  const index = task ? order.indexOf(task.id) : -1

  function openAt(position: number) {
    const taskId = order[position]
    if (taskId) openTask(taskId)
  }

  function handleDelete() {
    if (!task) return
    closeTask()
    remove(task)
  }

  return (
    <AppSheet
      isOpen={openedTask !== null}
      onOpenChange={closeTask}
      size="lg"
      navigationLeading={
        task && (
          <span className="font-mono text-xs text-muted-foreground">
            {taskCode(task)}
          </span>
        )
      }
      navigation={
        index === -1
          ? undefined
          : {
              index,
              total: order.length,
              onPrevious: () => openAt(index - 1),
              onNext: () => openAt(index + 1),
            }
      }
      navigationActions={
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
      }
    >
      {task && (
        <div
          key={task.id}
          className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-8"
        >
          <TaskText task={task} />
          <TaskProperties task={task} />
          <TaskLinks task={task} />
          <TaskSubtasks task={task} />
          <TaskActivity taskId={task.id} />
        </div>
      )}
      <RenameResourceDialog />
    </AppSheet>
  )
}
