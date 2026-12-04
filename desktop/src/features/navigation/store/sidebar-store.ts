import { create } from "zustand"
import { persist } from "zustand/middleware"

const MIN_WIDTH = 200
const MAX_WIDTH = 360

interface SidebarState {
  isOpen: boolean
  width: number
  collapsedGroups: string[]
  setOpen: (isOpen: boolean) => void
  setWidth: (width: number) => void
  toggleGroup: (group: string) => void
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      isOpen: true,
      width: 232,
      collapsedGroups: [],
      setOpen: (isOpen) => set({ isOpen }),
      setWidth: (width) =>
        set({ width: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)) }),
      toggleGroup: (group) =>
        set(({ collapsedGroups }) => ({
          collapsedGroups: collapsedGroups.includes(group)
            ? collapsedGroups.filter((current) => current !== group)
            : [...collapsedGroups, group],
        })),
    }),
    { name: "nx-todo-sidebar" }
  )
)
