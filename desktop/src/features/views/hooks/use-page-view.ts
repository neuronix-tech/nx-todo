import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { DEFAULT_VIEW } from "@/features/views/constants/default-view"
import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import { LAYOUTS } from "@/features/views/constants/layouts"
import { useLayoutStore } from "@/features/views/store/layout-store"
import { useViewStore } from "@/features/views/store/view-store"
import type { ViewConfig, ViewFilters } from "@/types/bindings/views"

type FilterKey = keyof ViewFilters

export function usePageView() {
  const { path, view, filters } = useTaskListPage()
  const changed = useViewStore((state) => state.pages[path])
  const changePage = useViewStore((state) => state.changePage)
  const resetPage = useViewStore((state) => state.resetPage)
  const { layout, setLayout } = useLayoutStore()
  const saved = changed ?? view?.config ?? DEFAULT_VIEW
  const config = {
    ...saved,
    filters: {
      ...EMPTY_FILTERS,
      ...(changed ? saved.filters : (filters ?? saved.filters)),
    },
    layout,
  }

  function change(next: Partial<ViewConfig>) {
    if (next.layout) setLayout(next.layout)
    changePage(path, { ...config, ...next })
  }

  function toggleFilter<Key extends FilterKey>(
    key: Key,
    value: ViewFilters[Key][number]
  ) {
    const current: ViewFilters[Key][number][] = config.filters[key]
    const next = current.includes(value)
      ? current.filter((selected) => selected !== value)
      : [...current, value]
    change({ filters: { ...config.filters, [key]: next } })
  }

  function showOnly<Key extends FilterKey>(
    key: Key,
    value: ViewFilters[Key][number]
  ) {
    change({ filters: { ...EMPTY_FILTERS, [key]: [value] } })
  }

  function showNextLayout() {
    const index = LAYOUTS.findIndex((option) => option.value === config.layout)
    const next = LAYOUTS[(index + 1) % LAYOUTS.length]
    if (next) change({ layout: next.value })
  }

  return {
    ...config,
    config,
    hasChanges:
      view !== null &&
      JSON.stringify([config.filters, config.sort]) !==
        JSON.stringify([view.config.filters, view.config.sort]),
    change,
    toggleFilter,
    showOnly,
    showNextLayout,
    clearFilter: (key: FilterKey) =>
      change({ filters: { ...config.filters, [key]: [] } }),
    clearFilters: () => change({ filters: EMPTY_FILTERS }),
    reset: () => resetPage(path),
  }
}
