import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import type { TableSort } from "@/features/tasks/types/table-sort"
import { pageSettingsStorage } from "@/features/views/services/page-settings-storage"
import type { ViewConfig } from "@/types/bindings/views"

interface ViewState {
  pages: Record<string, ViewConfig>
  tableSorts: Record<string, TableSort | null>
  changePage: (path: string, config: ViewConfig) => void
  changeTableSort: (path: string, sort: TableSort | null) => void
}

export const useViewStore = create<ViewState>()(
  persist(
    (set) => ({
      pages: {},
      tableSorts: {},
      changePage: (path, config) =>
        set(({ pages }) => ({ pages: { ...pages, [path]: config } })),
      changeTableSort: (path, sort) =>
        set(({ tableSorts }) => ({
          tableSorts: { ...tableSorts, [path]: sort },
        })),
    }),
    {
      name: "page-settings",
      storage: createJSONStorage(() => pageSettingsStorage),
      skipHydration: true,
    }
  )
)
