import type { DueFilter } from "@/types/bindings/views"

export const DUE_FILTERS: { value: DueFilter; label: string }[] = [
  { value: "overdue", label: "Overdue" },
  { value: "today", label: "Today" },
  { value: "week", label: "Next 7 days" },
]
