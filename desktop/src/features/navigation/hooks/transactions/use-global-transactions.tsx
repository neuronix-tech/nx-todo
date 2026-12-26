import { useNavigate } from "react-router"

import { APP_PAGES } from "@/config/navigation/app-pages"
import { useAlarmTransactions } from "@/features/navigation/hooks/transactions/use-alarm-transactions"
import { useFocusTransactions } from "@/features/navigation/hooks/transactions/use-focus-transactions"
import { useIntegrationTransactions } from "@/features/navigation/hooks/transactions/use-integration-transactions"
import { useListTransactions } from "@/features/navigation/hooks/transactions/use-list-transactions"
import { useProjectTransactions } from "@/features/navigation/hooks/transactions/use-project-transactions"
import { useSelectionTransactions } from "@/features/navigation/hooks/transactions/use-selection-transactions"
import { useSettingTransactions } from "@/features/navigation/hooks/transactions/use-setting-transactions"
import { useSidebarTransactions } from "@/features/navigation/hooks/transactions/use-sidebar-transactions"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { createProject } from "@/features/projects/services/create-project"
import { useOpenTask } from "@/features/tasks/hooks/actions/use-open-task"
import { useDeletedTasks } from "@/features/tasks/queries/use-deleted-tasks"
import { restoreTasks } from "@/features/tasks/services/restore-tasks"
import { revertLast } from "@/features/tasks/utils/revert-last"
import { taskCode } from "@/features/tasks/utils/task-code"
import { formatRelativeTime } from "@/lib/format/dates"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { successToast } from "@/components/feedback/form-toast"
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconBolt,
  IconFolderPlus,
  IconPlus,
  IconRestore,
  IconTrash,
} from "@tabler/icons-react"

export function useGlobalTransactions(): GlobalTransaction[] {
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const navigate = useNavigate()
  const { mutate: addProject } = useDesktopMutation(createProject, {
    onSuccess: (project) => void navigate(`/projects/${project.id}`),
  })
  const { data: deletedTasks = [] } = useDeletedTasks()
  const { openTask } = useOpenTask()
  const { mutate: restore } = useDesktopMutation(restoreTasks, {
    onSuccess: (_, [id]) => {
      if (!id) return
      const task = deletedTasks.find((deleted) => deleted.id === id)
      successToast("Task restored.", task?.title)
      openTask(id)
    },
  })
  const projectTransactions = useProjectTransactions()
  const listTransactions = useListTransactions()
  const sidebarTransactions = useSidebarTransactions()
  const integrationTransactions = useIntegrationTransactions()
  const focusTransactions = useFocusTransactions()
  const alarmTransactions = useAlarmTransactions()
  const selectionTransactions = useSelectionTransactions()
  const settingTransactions = useSettingTransactions()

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
      code: "TA29",
      title: "Undo the last change",
      area: "Tasks",
      keywords: "revert back",
      icon: <IconArrowBackUp />,
      shortcut: "undo",
      run: () => void revertLast("undo"),
    },
    {
      code: "TA30",
      title: "Redo the last undone change",
      area: "Tasks",
      keywords: "again forward",
      icon: <IconArrowForwardUp />,
      shortcut: "redo",
      run: () => void revertLast("redo"),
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
      run: (id) => restore([id]),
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
    ...focusTransactions,
    ...alarmTransactions,
    ...selectionTransactions,
    ...settingTransactions,
  ]
}
