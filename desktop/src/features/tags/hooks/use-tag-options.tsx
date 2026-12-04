import { useTags } from "@/features/tags/queries/use-tags"

import { ToneDot } from "@/components/data-display/tone-dot"
import type { PickerOption } from "@/components/forms/option-list"

export function useTagOptions(): PickerOption[] {
  const { data: tags = [] } = useTags()
  return tags.map((tag) => ({
    value: tag.id,
    label: tag.name,
    icon: <ToneDot color={tag.color} />,
  }))
}
