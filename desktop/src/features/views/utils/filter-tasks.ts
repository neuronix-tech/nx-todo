import { dueLevel } from "@/features/tasks/utils/due-level"
import { taskApps } from "@/features/tasks/utils/task-apps"
import { daysUntil } from "@/lib/format/dates"
import type { Task } from "@/types/bindings/tasks"
import type { DueFilter, ViewFilters } from "@/types/bindings/views"

const DAYS_IN_WEEK = 7

interface DueContext {
  today: string
  finishedIds: Set<string>
}

export function matchesDue(
  dueDate: string | null,
  filter: DueFilter,
  today: string
): boolean {
  if (!dueDate) return false
  if (filter === "week") {
    const days = daysUntil(dueDate, today)
    return days >= 0 && days < DAYS_IN_WEEK
  }
  return dueLevel(dueDate, today) === (filter === "overdue" ? "late" : filter)
}

const MATCHERS: {
  [Key in Exclude<keyof ViewFilters, "due">]: (
    task: Task,
    values: ViewFilters[Key]
  ) => boolean
} = {
  statusIds: (task, values) => values.includes(task.statusId),
  priorities: (task, values) => values.includes(task.priority),
  tagIds: (task, values) => task.tagIds.some((tagId) => values.includes(tagId)),
  projectIds: (task, values) =>
    task.projectId !== null && values.includes(task.projectId),
  apps: (task, values) => taskApps(task).some((app) => values.includes(app)),
  work: (task) => task.finishedWork !== null,
}

function matches<Key extends keyof typeof MATCHERS>(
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
  "apps",
  "work",
] as const

export function filterTasks(
  tasks: Task[],
  filters: ViewFilters,
  { today, finishedIds }: DueContext,
  ignoredKey?: keyof ViewFilters
): Task[] {
  function isDue(task: Task) {
    return (
      ignoredKey === "due" ||
      filters.due.length === 0 ||
      (!finishedIds.has(task.statusId) &&
        filters.due.some((due) => matchesDue(task.dueDate, due, today)))
    )
  }

  return tasks.filter(
    (task) =>
      isDue(task) &&
      FILTER_KEYS.every(
        (key) => key === ignoredKey || matches(task, filters, key)
      )
  )
}
