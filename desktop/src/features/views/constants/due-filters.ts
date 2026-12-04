import type { DueLevel } from "@/features/tasks/utils/due-level"
import type { DueFilter } from "@/types/bindings/views"

export interface DueFilterOption {
  value: DueFilter
  label: string
  level: DueLevel
  action: string
}

export const DUE_FILTERS: DueFilterOption[] = [
  { value: "overdue", label: "Late", level: "late", action: "Show late tasks" },
  {
    value: "today",
    label: "Today",
    level: "today",
    action: "Show tasks due today",
  },
  {
    value: "soon",
    label: "Soon",
    level: "soon",
    action: "Show tasks due soon",
  },
  {
    value: "week",
    label: "Next 7 days",
    level: "later",
    action: "Show tasks due in the next 7 days",
  },
]
