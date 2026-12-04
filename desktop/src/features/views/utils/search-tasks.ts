import { taskCode } from "@/features/tasks/utils/task-code"
import { scoreText } from "@/lib/search/score-text"
import type { Task } from "@/types/bindings/tasks"

export function searchTasks(
  tasks: Task[],
  search: string,
  describe: (task: Task) => string
): Task[] {
  if (search.trim() === "") return tasks
  return tasks.filter(
    (task) =>
      scoreText(search, `${task.title} ${taskCode(task)} ${describe(task)}`) > 0
  )
}
