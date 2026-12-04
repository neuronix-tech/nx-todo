import type { DueLevel } from "@/features/tasks/utils/due-level"
import type { DueFilter } from "@/types/bindings/views"

export interface DueFilterOption {
  value: DueFilter
  label: string
  level: DueLevel
}

export const DUE_FILTERS: DueFilterOption[] = [
  { value: "overdue", label: "Late", level: "late" },
  { value: "today", label: "Today", level: "today" },
  { value: "soon", label: "Soon", level: "soon" },
  { value: "week", label: "Next 7 days", level: "later" },
]
