import { taskCode } from "@/features/tasks/utils/task-code"
import { matchScore } from "@/lib/search/match-score"
import type { Task } from "@/types/bindings/tasks"
import type { Status, StatusCategory } from "@/types/bindings/workflow"

const CATEGORY_ORDER: StatusCategory[] = [
  "active",
  "open",
  "backlog",
  "inactive",
  "done",
  "canceled",
]
const FINISHED: StatusCategory[] = ["done", "canceled"]
const MOST_TASKS = 8

export function findTasks(
  tasks: Task[],
  statuses: Status[],
  query: string
): Task[] {
  const categories = new Map(statuses.map(({ id, category }) => [id, category]))
  const isSearching = query.trim() !== ""

  function categoryOf(task: Task): StatusCategory {
    return categories.get(task.statusId) ?? "open"
  }

  return tasks
    .filter((task) => isSearching || !FINISHED.includes(categoryOf(task)))
    .map((task) => ({
      task,
      score: matchScore(`${taskCode(task)} ${task.title}`, query),
      place: CATEGORY_ORDER.indexOf(categoryOf(task)),
    }))
    .filter(({ score }) => score > 0)
    .sort(
      (first, second) =>
        second.score - first.score || first.place - second.place
    )
    .slice(0, MOST_TASKS)
    .map(({ task }) => task)
}
