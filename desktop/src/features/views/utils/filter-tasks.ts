import { daysUntil } from "@/lib/format/dates"
import type { Task } from "@/types/bindings/tasks"
import type { DueFilter, ViewFilters } from "@/types/bindings/views"

const DAYS_IN_WEEK = 7

function matchesDue(dueDate: string | null, filter: DueFilter): boolean {
  if (!dueDate) return false
  const days = daysUntil(dueDate)
  if (filter === "overdue") return days < 0
  if (filter === "today") return days === 0
  return days >= 0 && days < DAYS_IN_WEEK
}

const MATCHERS: {
  [Key in keyof ViewFilters]: (task: Task, values: ViewFilters[Key]) => boolean
} = {
  statusIds: (task, values) => values.includes(task.statusId),
  priorities: (task, values) => values.includes(task.priority),
  tagIds: (task, values) => task.tagIds.some((tagId) => values.includes(tagId)),
  projectIds: (task, values) =>
    task.projectId !== null && values.includes(task.projectId),
  sources: (task, values) => values.includes(task.source),
  due: (task, values) =>
    values.some((filter) => matchesDue(task.dueDate, filter)),
}

function matches<Key extends keyof ViewFilters>(
  task: Task,
  filters: ViewFilters,
  key: Key
): boolean {
  const values = filters[key]
  return values.length === 0 || MATCHERS[key](task, values)
}

const FILTER_KEYS = [
  "statusIds",
  "priorities",
  "tagIds",
  "projectIds",
  "sources",
  "due",
] as const

export function filterTasks(
  tasks: Task[],
  filters: ViewFilters,
  ignoredKey?: keyof ViewFilters
): Task[] {
  return tasks.filter((task) =>
    FILTER_KEYS.every(
      (key) => key === ignoredKey || matches(task, filters, key)
    )
  )
}
