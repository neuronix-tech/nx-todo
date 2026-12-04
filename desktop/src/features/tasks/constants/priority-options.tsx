import { PRIORITIES } from "@/features/tasks/constants/priorities"

import type { PickerOption } from "@/components/forms/option-list"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"

export const PRIORITY_OPTIONS: PickerOption[] = PRIORITIES.map((priority) => ({
  value: priority.value,
  label: priority.label,
  icon: <PriorityIcon priority={priority.value} />,
}))
