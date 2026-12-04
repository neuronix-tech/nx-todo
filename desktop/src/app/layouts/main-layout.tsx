import { useEffect, type CSSProperties } from "react"
import { Outlet, useLocation } from "react-router"

import { useAppShortcuts } from "@/features/navigation/hooks/use-app-shortcuts"
import { useOpenTaskRequests } from "@/features/navigation/hooks/use-open-task-requests"
import { useSidebarKeyGuard } from "@/features/navigation/hooks/use-sidebar-key-guard"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { cn } from "@/lib/utils"

import { SidebarProvider } from "@/components/ui/sidebar"
import { CommandPalette } from "@/features/navigation/components/palette/command-palette"
import { ShortcutsDialog } from "@/features/shortcuts/components/shortcuts-dialog"
import { AppSidebar } from "@/features/navigation/components/sidebar/app-sidebar"
import { SidebarToggle } from "@/features/navigation/components/sidebar/sidebar-toggle"
import { AttachLinkDialog } from "@/features/resources/components/dialogs/attach-link-dialog"
import { CreateTaskDialog } from "@/features/tasks/components/dialogs/create-task-dialog"
import { TaskQuickPicker } from "@/features/tasks/components/dialogs/task-quick-picker"
import { TaskPage } from "@/features/tasks/pages/task-page"

export function MainLayout() {
  const width = useSidebarStore((state) => state.width)
  const isOpen = useSidebarStore((state) => state.isOpen)
  const isResizing = useSidebarStore((state) => state.isResizing)
  const setOpen = useSidebarStore((state) => state.setOpen)
  const { key: locationKey } = useLocation()
  const closeTask = useTaskDialogStore((state) => state.closeTask)
  const openTaskId = useTaskDialogStore((state) => state.openTaskId)
  const isTaskOpen = useTask(openTaskId) !== null
  useAppShortcuts()
  useOpenTaskRequests()
  useSidebarKeyGuard()

  useEffect(() => closeTask(), [locationKey, closeTask])

  return (
    <SidebarProvider
      open={isOpen}
      onOpenChange={setOpen}
      style={{ "--sidebar-width": `${width}px` } as CSSProperties}
      className={cn(
        "h-full min-h-0",
        isResizing && "**:data-[slot=sidebar-gap]:transition-none"
      )}
    >
      <AppSidebar />
      <SidebarToggle />
      <main className="relative flex h-full min-w-0 flex-1 flex-col bg-background">
        <div inert={isTaskOpen} className="flex min-h-0 flex-1 flex-col">
          <Outlet />
        </div>
        <TaskPage />
      </main>
      <CreateTaskDialog />
      <TaskQuickPicker />
      <AttachLinkDialog />
      <CommandPalette />
      <ShortcutsDialog />
    </SidebarProvider>
  )
}
