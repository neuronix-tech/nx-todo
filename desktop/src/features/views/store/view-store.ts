import { create } from "zustand"
import { persist } from "zustand/middleware"

import { LAYOUTS } from "@/features/views/constants/layouts"
import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import type {
  SavedView,
  ViewConfig,
  ViewFilters,
  ViewLayout,
  ViewSort,
} from "@/types/bindings/views"

type FilterKey = keyof ViewFilters

interface ViewState extends ViewConfig {
  viewId: string | null
  toggleFilter: <K extends FilterKey>(
    key: K,
    value: ViewFilters[K][number]
  ) => void
  showOnly: <K extends FilterKey>(key: K, value: ViewFilters[K][number]) => void
  clearFilter: (key: FilterKey) => void
  clearFilters: () => void
  setLayout: (layout: ViewLayout) => void
  showNextLayout: () => void
  setSort: (sort: ViewSort) => void
  openView: (view: SavedView) => void
  setViewId: (viewId: string | null) => void
}

export const useViewStore = create<ViewState>()(
  persist(
    (set) => ({
      viewId: null,
      filters: EMPTY_FILTERS,
      layout: "board",
      sort: "manual",
      toggleFilter: (key, value) =>
        set(({ filters }) => {
          const current: ViewFilters[typeof key][number][] = filters[key]
          const next = current.includes(value)
            ? current.filter((selected) => selected !== value)
            : [...current, value]
          return { viewId: null, filters: { ...filters, [key]: next } }
        }),
      showOnly: (key, value) =>
        set({ viewId: null, filters: { ...EMPTY_FILTERS, [key]: [value] } }),
      clearFilter: (key) =>
        set(({ filters }) => ({
          viewId: null,
          filters: { ...filters, [key]: [] },
        })),
      clearFilters: () => set({ filters: EMPTY_FILTERS, viewId: null }),
      setLayout: (layout) => set({ layout }),
      showNextLayout: () =>
        set(({ layout }) => {
          const index = LAYOUTS.findIndex((option) => option.value === layout)
          return { layout: LAYOUTS[(index + 1) % LAYOUTS.length]?.value }
        }),
      setSort: (sort) => set({ sort }),
      openView: ({ id, config }) => set({ viewId: id, ...config }),
      setViewId: (viewId) => set({ viewId }),
    }),
    { name: "nx-todo-view" }
  )
)
