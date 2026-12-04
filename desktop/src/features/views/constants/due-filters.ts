import type { DueFilter } from "@/types/bindings/views"

export const DUE_FILTERS: { value: DueFilter; label: string }[] = [
  { value: "overdue", label: "Late" },
  { value: "today", label: "Today" },
  { value: "soon", label: "Soon" },
  { value: "week", label: "Next 7 days" },
]
