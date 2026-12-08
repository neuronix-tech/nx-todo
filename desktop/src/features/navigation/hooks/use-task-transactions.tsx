import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useAlarms } from "@/features/alarms/queries/use-alarms"
import { useSchedule } from "@/features/integrations/hooks/use-schedule"
import { useIsIntegrationEnabled } from "@/features/integrations/hooks/use-is-integration-enabled"
import { useLinearTeams } from "@/features/integrations/queries/use-linear-teams"
import { useWorktreeRepositories } from "@/features/integrations/queries/use-worktree-repositories"
import { createTaskIssue } from "@/features/integrations/services/create-task-issue"
import { createTaskWorktree } from "@/features/integrations/services/create-task-worktree"
import { useAttachStore } from "@/features/integrations/store/attach-store"
import type { TaskTransaction } from "@/features/navigation/types/transaction"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { appResources } from "@/features/resources/utils/app-resources"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useConfirmDeleteTask } from "@/features/tasks/hooks/use-confirm-delete-task"
import {
  useTaskDialogStore,
  type QuickPickerField,
} from "@/features/tasks/store/task-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import { successToast } from "@/components/feedback/form-toast"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import {
  IconAlarmOff,
  IconAlarmPlus,
  IconAntennaBars5,
  IconArrowMerge,
  IconCalendar,
  IconCircleDot,
  IconExternalLink,
  IconFileText,
  IconFolder,
  IconLock,
  IconPlugConnected,
  IconTag,
  IconTrash,
  type Icon,
} from "@tabler/icons-react"

interface FieldTransaction {
  code: string
  title: string
  field: QuickPickerField
  shortcut: ShortcutAction
  icon: Icon
}

const FIELDS: FieldTransaction[] = [
  {
    code: "TA04",
    title: "Set status",
    field: "status",
    shortcut: "setStatus",
    icon: IconCircleDot,
  },
  {
    code: "TA05",
    title: "Set priority",
    field: "priority",
    shortcut: "setPriority",
    icon: IconAntennaBars5,
  },
  {
    code: "TA06",
    title: "Set due date",
    field: "dueDate",
    shortcut: "setDueDate",
    icon: IconCalendar,
  },
  {
    code: "TA07",
    title: "Set tags",
    field: "tags",
    shortcut: "setTags",
    icon: IconTag,
  },
  {
    code: "TA08",
    title: "Set project",
    field: "project",
    shortcut: "setProject",
    icon: IconFolder,
  },
  {
    code: "TA09",
    title: "Set the tasks that block it",
    field: "blockers",
    shortcut: "setBlockers",
    icon: IconLock,
  },
  {
    code: "AL01",
    title: "Set an alarm",
    field: "alarm",
    shortcut: "setAlarm",
    icon: IconAlarmPlus,
  },
  {
    code: "TA14",
    title: "Merge with another task",
    field: "merge",
    shortcut: "mergeTask",
    icon: IconArrowMerge,
  },
]

export function useTaskTransactions(): TaskTransaction[] {
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)
  const openAttach = useAttachStore((state) => state.openAttach)
  const { openTask } = useOpenTask()
  const askToDelete = useConfirmDeleteTask()
  const { mutate: openResource } = useOpenResource()
  const { data: teams = [] } = useLinearTeams(useIsIntegrationEnabled("linear"))
  const { data: repositories = [] } = useWorktreeRepositories(
    useIsIntegrationEnabled("orca")
  )
  const { mutate: createIssue } = useDesktopMutation(
    ({ taskId, team }: { taskId: string; team: string }) =>
      createTaskIssue(taskId, team),
    { onSuccess: () => successToast("Issue created.") }
  )
  const { mutate: createWorktree } = useDesktopMutation(
    ({ taskId, repository }: { taskId: string; repository: string }) =>
      createTaskWorktree(taskId, repository),
    { onSuccess: () => successToast("Worktree created.") }
  )
  const { mutate: openAll } = useDesktopMutation(openTaskResources)
  const { data: alarms = [] } = useAlarms()
  const { remove: removeAlarms } = useAlarmActions()

  function deleteAlarms(task: Task) {
    const ofTask = alarms.filter(({ taskId }) => taskId === task.id)
    if (ofTask.length > 0) removeAlarms(ofTask)
  }
  const schedule = useSchedule()

  const creations: TaskTransaction[] = [
    ...(schedule.isConnected
      ? [
          {
            code: "GC01",
            title: "Schedule the task",
            area: "Google Calendar",
            keywords: "calendar plan block time event",
            icon: <ResourceIcon provider="google-calendar" />,
            shortcut: "scheduleTask" as const,
            ask: schedule.question,
            runOn: schedule.answer,
          },
        ]
      : []),
    ...(teams.length > 0
      ? [
          {
            code: "LI01",
            title: "Create an issue from the task",
            area: "Linear",
            icon: <ResourceIcon provider="linear" />,
            ask: {
              placeholder: "Choose a team...",
              options: teams.map(({ key, name }) => ({
                value: key,
                label: name,
              })),
            },
            runOn: (task: Task, team: string) =>
              createIssue({ taskId: task.id, team }),
          },
        ]
      : []),
    ...(repositories.length > 0
      ? [
          {
            code: "OR01",
            title: "Create a worktree from the task",
            area: "Orca",
            icon: <ResourceIcon provider="orca" />,
            ask: {
              placeholder: "Choose a repository...",
              options: repositories.map(({ id, displayName }) => ({
                value: id,
                label: displayName,
              })),
            },
            runOn: (task: Task, repository: string) =>
              createWorktree({ taskId: task.id, repository }),
          },
        ]
      : []),
  ]

  return [
    {
      code: "TA03",
      title: "Open task",
      area: "Tasks",
      icon: <IconFileText />,
      shortcut: "openTask",
      runOn: (task) => openTask(task.id),
    },
    ...FIELDS.map(({ code, title, field, shortcut, icon: FieldIcon }) => ({
      code,
      title,
      area: code.startsWith("AL") ? "Alarms" : "Tasks",
      icon: <FieldIcon />,
      shortcut,
      runOn: (task: { id: string }) => openQuickPicker(task.id, field),
    })),
    {
      code: "TA10",
      title: "Link the task to an app",
      area: "Tasks",
      keywords: "attach assign unassign app integration remove",
      icon: <IconPlugConnected />,
      shortcut: "attachLink",
      runOn: (task) => openAttach(task.id),
    },
    {
      code: "TA11",
      title: "Open its first linked item",
      area: "Tasks",
      icon: <IconExternalLink />,
      shortcut: "openFirstLink",
      runOn: (task) => {
        const [resource] = appResources(task.resources)
        if (resource) openResource(resource.id)
      },
    },
    {
      code: "TA12",
      title: "Open all its linked items",
      area: "Tasks",
      icon: <IconExternalLink />,
      shortcut: "openLinks",
      runOn: (task) => openAll(task.id),
    },
    {
      code: "AL02",
      title: "Delete its alarms",
      area: "Alarms",
      keywords: "remove clear alarms reminders",
      icon: <IconAlarmOff />,
      runOn: deleteAlarms,
    },
    {
      code: "TA13",
      title: "Delete task",
      area: "Tasks",
      icon: <IconTrash />,
      shortcut: "deleteTask",
      runOn: (task) => askToDelete(task),
    },
    ...creations,
  ]
}
