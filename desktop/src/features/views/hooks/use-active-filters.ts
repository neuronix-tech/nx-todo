import { useFilterChoices } from "@/features/views/hooks/use-filter-choices"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { listPairs } from "@/features/views/utils/build-filters"
import type { ViewFilters } from "@/types/bindings/views"

interface ActiveFilter {
  key: keyof ViewFilters
  label: string
  values: string[]
}

export function useActiveFilters(): ActiveFilter[] {
  const { filters } = usePageView()
  const choices = useFilterChoices()
  const pairs = listPairs(filters)
  const active = new Map<string, ActiveFilter>()

  for (const { key, group = "", value, label } of choices) {
    if (!pairs.some((pair) => pair[0] === key && pair[1] === value)) continue
    const filter = active.get(key) ?? { key, label: group, values: [] }
    active.set(key, { ...filter, values: [...filter.values, label] })
  }
  return [...active.values()]
}
