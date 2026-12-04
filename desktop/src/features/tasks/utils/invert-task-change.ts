import type { PropertyChange } from "@/features/tasks/types/property-change"
import type { Task } from "@/types/bindings/tasks"

export function invertTaskChange(
  task: Task,
  change: PropertyChange
): PropertyChange {
  switch (change.field) {
    case "title":
      return { field: "title", value: task.title }
    case "statusId":
      return { field: "statusId", value: task.statusId }
    case "priority":
      return { field: "priority", value: task.priority }
    case "projectId":
      return { field: "projectId", value: task.projectId }
    case "dueDate":
      return { field: "dueDate", value: task.dueDate }
    case "tagIds":
      return { field: "tagIds", value: task.tagIds }
    case "blockerIds":
      return { field: "blockerIds", value: task.blockerIds }
  }
}
