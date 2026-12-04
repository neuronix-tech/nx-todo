import type { ViewSort } from "@/types/bindings/views"

export const SORTS: { value: ViewSort; label: string }[] = [
  { value: "manual", label: "Manual" },
  { value: "priority", label: "Priority" },
  { value: "dueDate", label: "Due date" },
  { value: "newest", label: "Newest" },
]
