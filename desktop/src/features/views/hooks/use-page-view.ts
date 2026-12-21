import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { DEFAULT_VIEW } from "@/features/views/constants/default-view"
import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import { LAYOUTS } from "@/features/views/constants/layouts"
import { useExistingFilters } from "@/features/views/hooks/use-existing-filters"
import { usePageStatuses } from "@/features/views/hooks/use-page-statuses"
import { useViewKey } from "@/features/views/hooks/use-view-key"
import { useViewStore } from "@/features/views/store/view-store"
import type { ViewConfig, ViewFilters } from "@/types/bindings/views"

type FilterKey = keyof ViewFilters

export function usePageView() {
  const { path, view, filters } = useTaskListPage()
  const key = useViewKey()
  const changed = useViewStore(({ pages }) => pages[key] ?? pages[path])
  const statuses = usePageStatuses()
  const changePage = useViewStore((state) => state.changePage)
  const withoutDeleted = useExistingFilters()
  const saved = changed ?? view?.config ?? DEFAULT_VIEW
  const shownFilters = withoutDeleted({
    ...EMPTY_FILTERS,
    ...(changed ? saved.filters : (filters ?? saved.filters)),
  })
  const columnCount = statuses?.filter(
    ({ id }) =>
      shownFilters.statusIds.length === 0 || shownFilters.statusIds.includes(id)
  ).length
  const canShowBoard = columnCount === undefined || columnCount > 1
  const layouts = LAYOUTS.filter(
    ({ value }) => canShowBoard || value !== "board"
  )
  const config = { ...saved, filters: shownFilters }
  const layout =
    canShowBoard || config.layout !== "board" ? config.layout : "list"

  function change(next: Partial<ViewConfig>) {
    changePage(key, { ...config, ...next })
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
    const index = layouts.findIndex((option) => option.value === layout)
    const next = layouts[(index + 1) % layouts.length]
    if (next) change({ layout: next.value })
  }

  return {
    ...config,
    layout,
    config,
    layouts,
    hasChanges:
      view !== null &&
      JSON.stringify([config.filters, config.sort]) !==
        JSON.stringify([withoutDeleted(view.config.filters), view.config.sort]),
    change,
    toggleFilter,
    showOnly,
    showNextLayout,
    clearFilter: (key: FilterKey) =>
      change({ filters: { ...config.filters, [key]: [] } }),
    clearFilters: () => change({ filters: EMPTY_FILTERS }),
    reset: () => {
      if (view) change({ filters: view.config.filters, sort: view.config.sort })
    },
  }
}
