import type { Priority } from "@/types/bindings/tasks"
import type { Tone } from "@/lib/colors/tones"

interface PriorityDefinition {
  value: Priority
  label: string
  tone: Tone
}

export const PRIORITIES: PriorityDefinition[] = [
  { value: "urgent", label: "Urgent", tone: "red" },
  { value: "high", label: "High", tone: "orange" },
  { value: "medium", label: "Medium", tone: "yellow" },
  { value: "low", label: "Low", tone: "blue" },
  { value: "none", label: "No priority", tone: "zinc" },
]

export function isPriority(value: string): value is Priority {
  return PRIORITIES.some((priority) => priority.value === value)
}

export function priorityDefinition(value: Priority): PriorityDefinition {
  return (
    PRIORITIES.find((priority) => priority.value === value) ?? {
      value: "none",
      label: "No priority",
      tone: "zinc",
    }
  )
}
