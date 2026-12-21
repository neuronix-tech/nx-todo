import { useOpenTask } from "@/features/tasks/hooks/actions/use-open-task"
import { useOpenedTask } from "@/features/tasks/hooks/reading/use-opened-task"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"

export function useTaskPage() {
  const { openTask, closeTask } = useOpenTask()
  const order = useTaskFocusStore((state) => state.columns).flat()
  const task = useOpenedTask()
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
