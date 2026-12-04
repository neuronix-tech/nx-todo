import type { StatusCategory } from "@/types/bindings/workflow"

export const STATUS_CATEGORIES: { value: StatusCategory; label: string }[] = [
  { value: "open", label: "Not started" },
  { value: "active", label: "In progress" },
  { value: "done", label: "Finished" },
  { value: "archived", label: "Hidden" },
]
