import { Outlet } from "react-router"

import { useAppShortcuts } from "@/features/navigation/hooks/use-app-shortcuts"
import { useOpenTaskRequests } from "@/features/navigation/hooks/use-open-task-requests"
import { useOpenedTask } from "@/features/tasks/hooks/use-opened-task"

import { CommandPalette } from "@/features/navigation/components/palette/command-palette"
import { TopBar } from "@/features/navigation/components/top-bar/top-bar"
import { AttachLinkDialog } from "@/features/resources/components/dialogs/attach-link-dialog"
import { ShortcutsDialog } from "@/features/shortcuts/components/shortcuts-dialog"
import { CreateTaskDialog } from "@/features/tasks/components/dialogs/create-task-dialog"
import { TaskQuickPicker } from "@/features/tasks/components/dialogs/task-quick-picker"
import { TaskPage } from "@/features/tasks/pages/task-page"

export function MainLayout() {
  const isTaskOpen = useOpenedTask() !== null
  useAppShortcuts()
  useOpenTaskRequests()

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <main className="relative flex min-h-0 flex-1 flex-col bg-background">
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
    </div>
  )
}
