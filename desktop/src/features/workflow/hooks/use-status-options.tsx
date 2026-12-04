import { useStatuses } from "@/features/workflow/queries/use-statuses"

import { ToneDot } from "@/components/data-display/tone-dot"
import type { PickerOption } from "@/components/forms/option-list"

export function useStatusOptions(): PickerOption[] {
  const { data: statuses = [] } = useStatuses()
  return statuses.map((status) => ({
    value: status.id,
    label: status.name,
    icon: <ToneDot color={status.color} />,
  }))
}
