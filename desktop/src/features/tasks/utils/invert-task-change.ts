import type { Task, TaskChange } from "@/types/bindings/tasks"

export function invertTaskChange(task: Task, change: TaskChange): TaskChange {
  switch (change.field) {
    case "title":
      return { field: "title", value: task.title }
    case "description":
      return { field: "description", value: task.description }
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
