import { useTask } from "@/features/tasks/hooks/use-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"

export function useTaskPage() {
  const openTaskId = useTaskDialogStore((state) => state.openTaskId)
  const openTask = useTaskDialogStore((state) => state.openTask)
  const closeTask = useTaskDialogStore((state) => state.closeTask)
  const order = useTaskFocusStore((state) => state.columns).flat()
  const task = useTask(openTaskId)
  const index = task ? order.indexOf(task.id) : -1

  function findAt(position: number) {
    const taskId = index === -1 ? undefined : order[position]
    return taskId ? () => openTask(taskId) : undefined
  }

  return {
    task,
    closeTask,
    position: index === -1 ? null : `${index + 1} / ${order.length}`,
    openPrevious: findAt(index - 1),
    openNext: findAt(index + 1),
  }
}
