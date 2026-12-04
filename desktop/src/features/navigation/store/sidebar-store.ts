import { create } from "zustand"
import { persist } from "zustand/middleware"

import {
  SIDEBAR_GROUPS,
  type SidebarGroupTitle,
} from "@/features/navigation/constants/sidebar-groups"

export function isAllCollapsed(collapsedGroups: SidebarGroupTitle[]): boolean {
  return SIDEBAR_GROUPS.every(({ title }) => collapsedGroups.includes(title))
}

const MIN_WIDTH = 216
const MAX_WIDTH = 360

interface SidebarState {
  isOpen: boolean
  isResizing: boolean
  width: number
  collapsedGroups: SidebarGroupTitle[]
  setOpen: (isOpen: boolean) => void
  setWidth: (width: number) => void
  setResizing: (isResizing: boolean) => void
  toggleGroup: (group: SidebarGroupTitle) => void
  collapseAll: () => void
  expandAll: () => void
  toggleAll: () => void
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set, get) => ({
      isOpen: true,
      isResizing: false,
      width: 232,
      collapsedGroups: [],
      setOpen: (isOpen) => set({ isOpen }),
      setWidth: (width) =>
        set({ width: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)) }),
      setResizing: (isResizing) => set({ isResizing }),
      collapseAll: () =>
        set({ collapsedGroups: SIDEBAR_GROUPS.map(({ title }) => title) }),
      expandAll: () => set({ collapsedGroups: [] }),
      toggleAll: () =>
        isAllCollapsed(get().collapsedGroups)
          ? get().expandAll()
          : get().collapseAll(),
      toggleGroup: (group) =>
        set(({ collapsedGroups }) => ({
          collapsedGroups: collapsedGroups.includes(group)
            ? collapsedGroups.filter((current) => current !== group)
            : [...collapsedGroups, group],
        })),
    }),
    {
      name: "nx-todo-sidebar",
      partialize: ({ isOpen, width, collapsedGroups }) => ({
        isOpen,
        width,
        collapsedGroups,
      }),
    }
  )
)
