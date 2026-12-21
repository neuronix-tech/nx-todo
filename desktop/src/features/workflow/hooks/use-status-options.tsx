import { useStatuses } from "@/features/workflow/queries/use-statuses"

import type { PickerOption } from "@/components/forms/option-list"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"

export function useStatusOptions(): PickerOption[] {
  const { data: statuses = [] } = useStatuses()
  return statuses.map((status) => ({
    value: status.id,
    label: status.name,
    icon: <StatusIcon status={status} />,
  }))
}
