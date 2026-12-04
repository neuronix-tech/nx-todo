import type { CSSProperties } from "react"
import { Outlet } from "react-router"

import { useAppShortcuts } from "@/features/navigation/hooks/use-app-shortcuts"
import { useOpenTaskRequests } from "@/features/navigation/hooks/use-open-task-requests"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"

import { SidebarProvider } from "@/components/ui/sidebar"
import { CommandPalette } from "@/features/navigation/components/palette/command-palette"
import { ShortcutsDialog } from "@/features/shortcuts/components/shortcuts-dialog"
import { AppSidebar } from "@/features/navigation/components/sidebar/app-sidebar"
import { AttachLinkDialog } from "@/features/resources/components/dialogs/attach-link-dialog"
import { CreateTaskDialog } from "@/features/tasks/components/dialogs/create-task-dialog"
import { TaskQuickPicker } from "@/features/tasks/components/dialogs/task-quick-picker"
import { TaskSheet } from "@/features/tasks/components/detail/task-sheet"

export function MainLayout() {
  const width = useSidebarStore((state) => state.width)
  const isOpen = useSidebarStore((state) => state.isOpen)
  const setOpen = useSidebarStore((state) => state.setOpen)
  useAppShortcuts()
  useOpenTaskRequests()

  return (
    <SidebarProvider
      open={isOpen}
      onOpenChange={setOpen}
      style={{ "--sidebar-width": `${width}px` } as CSSProperties}
      className="h-full min-h-0"
    >
      <AppSidebar />
      <main className="flex h-full min-w-0 flex-1 flex-col bg-background">
        <Outlet />
      </main>
      <TaskSheet />
      <CreateTaskDialog />
      <TaskQuickPicker />
      <AttachLinkDialog />
      <CommandPalette />
      <ShortcutsDialog />
    </SidebarProvider>
  )
}
