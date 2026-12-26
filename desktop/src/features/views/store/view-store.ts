import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import type { TableSort } from "@/features/tasks/types/table-sort"
import { pageSettingsStorage } from "@/features/views/services/page-settings-storage"
import type { TaskTab } from "@/features/views/types/task-tab"
import type { ViewConfig } from "@/types/bindings/views"

interface ViewState {
  pages: Record<string, ViewConfig>
  tableSorts: Record<string, TableSort | null>
  tabs: Record<string, TaskTab>
  collapsedGroups: Record<string, string[]>
  changePage: (path: string, config: ViewConfig) => void
  changeTableSort: (path: string, sort: TableSort | null) => void
  changeTab: (path: string, tab: TaskTab) => void
  toggleGroup: (path: string, statusId: string) => void
  expandGroups: (path: string) => void
}

export const useViewStore = create<ViewState>()(
  persist(
    (set) => ({
      pages: {},
      tableSorts: {},
      tabs: {},
      collapsedGroups: {},
      changePage: (path, config) =>
        set(({ pages }) => ({ pages: { ...pages, [path]: config } })),
      changeTableSort: (path, sort) =>
        set(({ tableSorts }) => ({
          tableSorts: { ...tableSorts, [path]: sort },
        })),
      changeTab: (path, tab) =>
        set(({ tabs }) => ({ tabs: { ...tabs, [path]: tab } })),
      toggleGroup: (path, statusId) =>
        set(({ collapsedGroups }) => {
          const collapsed = collapsedGroups[path] ?? []
          return {
            collapsedGroups: {
              ...collapsedGroups,
              [path]: collapsed.includes(statusId)
                ? collapsed.filter((id) => id !== statusId)
                : [...collapsed, statusId],
            },
          }
        }),
      expandGroups: (path) =>
        set(({ collapsedGroups }) => ({
          collapsedGroups: { ...collapsedGroups, [path]: [] },
        })),
    }),
    {
      name: "page-settings",
      storage: createJSONStorage(() => pageSettingsStorage),
      skipHydration: true,
    }
  )
)
