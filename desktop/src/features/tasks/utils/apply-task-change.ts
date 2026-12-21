import type { PropertyChange } from "@/features/tasks/types/property-change"
import type { Task } from "@/types/bindings/tasks"

function withValue(values: string[], value: string): string[] {
  return values.includes(value) ? values : [...values, value]
}

function withoutValue(values: string[], value: string): string[] {
  return values.filter((current) => current !== value)
}

export function applyTaskChange(task: Task, change: PropertyChange): Task {
  switch (change.field) {
    case "addTag":
      return { ...task, tagIds: withValue(task.tagIds, change.value) }
    case "removeTag":
      return { ...task, tagIds: withoutValue(task.tagIds, change.value) }
    case "addBlocker":
      return change.value === task.id
        ? task
        : { ...task, blockerIds: withValue(task.blockerIds, change.value) }
    case "removeBlocker":
      return {
        ...task,
        blockerIds: withoutValue(task.blockerIds, change.value),
      }
    default:
      return { ...task, [change.field]: change.value }
  }
}
