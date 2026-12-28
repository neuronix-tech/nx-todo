import type { StatusCategory } from "@/types/bindings/workflow"

import {
  IconCircle,
  IconCircleCheckFilled,
  IconCircleDotted,
  IconCircleHalf2,
  IconCircleMinus,
  IconCircleXFilled,
  type Icon,
} from "@tabler/icons-react"

interface StatusCategoryDefinition {
  value: StatusCategory
  label: string
  icon: Icon
  color: string
}

export const STATUS_CATEGORIES: StatusCategoryDefinition[] = [
  {
    value: "inactive",
    label: "Inactive",
    icon: IconCircleMinus,
    color: "zinc",
  },
  {
    value: "backlog",
    label: "Backlog",
    icon: IconCircleDotted,
    color: "zinc",
  },
  { value: "open", label: "Not started", icon: IconCircle, color: "slate" },
  {
    value: "active",
    label: "In progress",
    icon: IconCircleHalf2,
    color: "amber",
  },
  {
    value: "done",
    label: "Done",
    icon: IconCircleCheckFilled,
    color: "emerald",
  },
  {
    value: "canceled",
    label: "Canceled",
    icon: IconCircleXFilled,
    color: "zinc",
  },
]

export function statusCategory(
  value: StatusCategory
): StatusCategoryDefinition | undefined {
  return STATUS_CATEGORIES.find((category) => category.value === value)
}
