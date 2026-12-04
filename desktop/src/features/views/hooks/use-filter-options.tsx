import { useFilterCounts } from "@/features/navigation/hooks/use-filter-counts"
import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useFilterChoices } from "@/features/views/hooks/use-filter-choices"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { buildFilters, listPairs } from "@/features/views/utils/build-filters"

import type { PickerOption } from "@/components/forms/option-list"

interface FilterOption extends PickerOption {
  isActive: boolean
  toggle: () => void
}

export function useFilterOptions(): FilterOption[] {
  const { scope } = useTaskListPage()
  const { filters, change } = usePageView()
  const choices = useFilterChoices()
  const counts = useFilterCounts()
  const active = listPairs(filters)

  return choices
    .filter(({ key }) => !scope?.[key])
    .map(({ key, value, label, group, icon }) => {
      const others = active.filter(
        (pair) => pair[0] !== key || pair[1] !== value
      )
      const isActive = others.length < active.length
      return {
        value: `${key} ${value}`,
        label,
        group,
        icon,
        detail: `${counts[key].get(value) ?? 0}`,
        isActive,
        toggle: () =>
          change({
            filters: buildFilters(
              isActive ? others : [...active, [key, value]]
            ),
          }),
      }
    })
    .filter((option) => option.isActive || option.detail !== "0")
}
