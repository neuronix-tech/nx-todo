import type { TaskColumn } from "@/features/tasks/types/task-column"

export const TASK_COLUMNS: TaskColumn[] = [
  { id: "title", label: "Task", className: "min-w-64 flex-1" },
  { id: "status", label: "Status", className: "w-36", field: "status" },
  { id: "priority", label: "Priority", className: "w-28", field: "priority" },
  {
    id: "project",
    label: "Project",
    className: "w-36 max-[1150px]:hidden",
    field: "project",
  },
  {
    id: "tags",
    label: "Tags",
    className: "w-40 max-[1150px]:hidden",
    field: "tags",
  },
  { id: "dueDate", label: "Due", className: "w-28", field: "dueDate" },
]
