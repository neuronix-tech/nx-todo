import type { Task } from "@/types/bindings/tasks"

export function reorderTasks(
  tasks: Task[],
  taskId: string,
  statusId: string,
  nextTaskId: string | null
): Task[] {
  const moved = tasks.find((task) => task.id === taskId)
  if (!moved) return tasks
  const others = tasks.filter((task) => task.id !== taskId)
  const nextIndex = others.findIndex((task) => task.id === nextTaskId)
  const index = nextIndex === -1 ? others.length : nextIndex
  return [
    ...others.slice(0, index),
    { ...moved, statusId },
    ...others.slice(index),
  ]
}
