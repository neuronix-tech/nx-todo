import type { CSSProperties } from "react"
import { Outlet } from "react-router"

import { useAppShortcuts } from "@/features/navigation/hooks/use-app-shortcuts"
import { useOpenTaskRequests } from "@/features/navigation/hooks/use-open-task-requests"
import { useSidebarKeyGuard } from "@/features/navigation/hooks/use-sidebar-key-guard"
import { useOpenDailyPrioritiesRequests } from "@/features/daily-priorities/hooks/use-open-daily-priorities-requests"
import { useUpdateChecks } from "@/features/updates/hooks/use-update-checks"
import { useSidebarStore } from "@/features/navigation/store/sidebar-store"
import { useWorktreeRequests } from "@/features/tasks/hooks/actions/use-worktree-requests"
import { usePlaceMark } from "@/features/tasks/hooks/layout/use-place-mark"
import { useOpenedTask } from "@/features/tasks/hooks/reading/use-opened-task"
import { useTaskFinishedNotices } from "@/features/tasks/hooks/selection/use-task-finished-notices"
import { cn } from "@/lib/utils"

import { CurrentConfirmDialog } from "@/components/dialogs/current-confirm-dialog"
import { SidebarProvider } from "@/components/ui/sidebar"
import { CommandPalette } from "@/features/navigation/components/palette/command-palette"
import { AppSidebar } from "@/features/navigation/components/sidebar/app-sidebar"
import { WindowBar } from "@/features/navigation/components/window/window-bar"
import { AlarmDialog } from "@/features/alarms/components/dialogs/alarm-dialog"
import { MoveSourceDialog } from "@/features/duplicates/components/dialogs/move-source-dialog"
import { AttachDialog } from "@/features/integrations/components/attach/attach-dialog"
import { ProjectSourcesDialog } from "@/features/projects/components/dialogs/project-sources-dialog"
import { DeleteProjectDialog } from "@/features/projects/components/dialogs/delete-project-dialog"
import { ProjectIconDialog } from "@/features/projects/components/dialogs/project-icon-dialog"
import { ShortcutsDialog } from "@/features/shortcuts/components/shortcuts-dialog"
import { CreateTaskDialog } from "@/features/tasks/components/dialogs/create-task-dialog"
import { DeleteTaskDialog } from "@/features/tasks/components/dialogs/delete-task-dialog"
import { DeleteWorktreesDialog } from "@/features/tasks/components/dialogs/delete-worktrees-dialog"
import { TaskQuickPicker } from "@/features/tasks/components/dialogs/task-quick-picker"
import { TaskPage } from "@/features/tasks/pages/task-page"
import { FinishedReviewNotice } from "@/features/tasks/components/review/finished-review-notice"
import { DeleteStatusDialog } from "@/features/workflow/components/dialogs/delete-status-dialog"
import { StatusDialog } from "@/features/workflow/components/dialogs/status-dialog"
import { TagDialog } from "@/features/tags/components/dialogs/tag-dialog"
import { SyncStatus } from "@/features/integrations/components/status/sync-status"
import { UpdateNotice } from "@/features/updates/components/update-notice"

export function MainLayout() {
  const { width, isOpen, isResizing, setOpen } = useSidebarStore()
  const isTaskOpen = useOpenedTask() !== null
  useAppShortcuts()
  useOpenTaskRequests()
  useOpenDailyPrioritiesRequests()
  useSidebarKeyGuard()
  useUpdateChecks()
  useTaskFinishedNotices()
  useWorktreeRequests()
  usePlaceMark()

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
      <WindowBar />
      <main className="flex h-full min-w-0 flex-1 flex-col bg-background">
        <div
          data-tauri-drag-region
          className="flex h-10 shrink-0 border-b bg-sidebar"
        >
          <div
            data-tauri-drag-region
            className="flex min-w-0 flex-1 overflow-x-auto"
          />
          <SyncStatus />
          <FinishedReviewNotice />
          <UpdateNotice />
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div
            inert={isTaskOpen}
            className="isolate flex min-h-0 flex-1 flex-col"
          >
            <Outlet />
          </div>
          <TaskPage />
        </div>
      </main>
      <CreateTaskDialog />
      <TaskQuickPicker />
      <AlarmDialog />
      <AttachDialog />
      <MoveSourceDialog />
      <StatusDialog />
      <TagDialog />
      <DeleteStatusDialog />
      <ProjectIconDialog />
      <ProjectSourcesDialog />
      <DeleteProjectDialog />
      <CommandPalette />
      <ShortcutsDialog />
      <CurrentConfirmDialog />
      <DeleteTaskDialog />
      <DeleteWorktreesDialog />
    </SidebarProvider>
  )
}
