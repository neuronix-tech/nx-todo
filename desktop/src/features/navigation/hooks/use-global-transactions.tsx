import { useNavigate } from "react-router"

import { APP_PAGES } from "@/config/navigation/app-pages"
import { useExportBackup } from "@/features/backups/hooks/use-export-backup"
import { openBackupsFolder } from "@/features/backups/services/open-backups-folder"
import { useAlarmTransactions } from "@/features/navigation/hooks/use-alarm-transactions"
import { useIntegrationTransactions } from "@/features/navigation/hooks/use-integration-transactions"
import { useListTransactions } from "@/features/navigation/hooks/use-list-transactions"
import { useProjectTransactions } from "@/features/navigation/hooks/use-project-transactions"
import { useSidebarTransactions } from "@/features/navigation/hooks/use-sidebar-transactions"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { createProject } from "@/features/projects/services/create-project"
import { checkForUpdate } from "@/features/updates/utils/check-for-update"
import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useDeletedTasks } from "@/features/tasks/queries/use-deleted-tasks"
import { restoreTask } from "@/features/tasks/services/restore-task"
import { taskCode } from "@/features/tasks/utils/task-code"
import { formatRelativeTime } from "@/lib/format/dates"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { isDarkTheme, useThemeStore } from "@/store/theme/theme-store"

import { successToast } from "@/components/feedback/form-toast"
import {
  IconBolt,
  IconDownload,
  IconFolderOpen,
  IconFolderPlus,
  IconKeyboard,
  IconPlus,
  IconRefresh,
  IconRestore,
  IconTrash,
  IconSunMoon,
} from "@tabler/icons-react"

export function useGlobalTransactions(): GlobalTransaction[] {
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const setShortcutsOpen = useCommandPaletteStore(
    (state) => state.setShortcutsOpen
  )
  const defaults = useNewTaskDefaults()
  const { theme, setTheme } = useThemeStore()
  const { exportBackup } = useExportBackup()
  const { mutate: showBackups } = useDesktopMutation(openBackupsFolder)
  const navigate = useNavigate()
  const { mutate: addProject } = useDesktopMutation(createProject, {
    onSuccess: (project) => void navigate(`/projects/${project.id}`),
  })
  const { data: deletedTasks = [] } = useDeletedTasks()
  const { openTask } = useOpenTask()
  const { mutate: restore } = useDesktopMutation(restoreTask, {
    onSuccess: (_, id) => {
      const task = deletedTasks.find((deleted) => deleted.id === id)
      successToast("Task restored.", task?.title)
      openTask(id)
    },
  })
  const projectTransactions = useProjectTransactions()
  const listTransactions = useListTransactions()
  const sidebarTransactions = useSidebarTransactions()
  const integrationTransactions = useIntegrationTransactions()
  const alarmTransactions = useAlarmTransactions()

  return [
    {
      code: "TA01",
      title: "New task",
      area: "Tasks",
      icon: <IconPlus />,
      shortcut: "newTask",
      run: () => openCreate(defaults),
    },
    {
      code: "TA16",
      title: "Restore a deleted task",
      area: "Tasks",
      keywords: "trash undelete recover bring back undo",
      icon: <IconRestore />,
      ask: {
        placeholder: "Choose a deleted task...",
        options: deletedTasks.map(({ id, number, title, deletedAt }) => ({
          value: id,
          label: title,
          detail: `${taskCode({ number })} · ${formatRelativeTime(deletedAt)}`,
          icon: <IconTrash />,
        })),
      },
      run: (id) => restore(id),
    },
    ...APP_PAGES.map((page) => ({
      code: page.code,
      title: page.title,
      area: "Pages",
      icon: <page.icon />,
      shortcut: page.shortcut,
      run: () => void navigate(page.path),
    })),
    {
      code: "PR01",
      title: "New project",
      area: "Projects",
      icon: <IconFolderPlus />,
      ask: { placeholder: "Name of the project..." },
      run: (name) => addProject(name),
    },
    ...projectTransactions,
    ...listTransactions,
    ...sidebarTransactions,
    {
      code: "AU01",
      title: "New automation",
      area: "Automations",
      icon: <IconBolt />,
      run: () => void navigate("/automations/new"),
    },
    ...integrationTransactions,
    ...alarmTransactions,
    {
      code: "SE01",
      title: "Switch theme",
      area: "Settings",
      keywords: "dark light mode",
      icon: <IconSunMoon />,
      run: () => setTheme(isDarkTheme(theme) ? "light" : "dark"),
    },
    {
      code: "SE02",
      title: "Keyboard shortcuts",
      area: "Settings",
      icon: <IconKeyboard />,
      shortcut: "help",
      run: () => setShortcutsOpen(true),
    },
    {
      code: "SE03",
      title: "Export a backup",
      area: "Settings",
      icon: <IconDownload />,
      run: exportBackup,
    },
    {
      code: "SE04",
      title: "Show backups folder",
      area: "Settings",
      icon: <IconFolderOpen />,
      run: () => showBackups(),
    },
    {
      code: "SE05",
      title: "Check for updates",
      area: "Settings",
      keywords: "update new version upgrade",
      icon: <IconRefresh />,
      run: () => void checkForUpdate(true),
    },
  ]
}
