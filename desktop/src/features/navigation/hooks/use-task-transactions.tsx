import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useAlarms } from "@/features/alarms/queries/use-alarms"
import { useSchedule } from "@/features/integrations/hooks/use-schedule"
import { useAttachChoice } from "@/features/integrations/hooks/use-attach-choice"
import { useCreationChoices } from "@/features/integrations/hooks/use-creation-choices"
import type { Creation } from "@/features/integrations/types/app-choice"
import { attachedChoice } from "@/features/integrations/utils/attached-choice"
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

import { CreationIcon } from "@/features/integrations/components/badges/creation-icon"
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
  const { choices, rankFor } = useCreationChoices()
  const { mutate: attach } = useAttachChoice()
  const { mutate: openAll } = useDesktopMutation(openTaskResources)
  const { data: alarms = [] } = useAlarms()
  const { remove: removeAlarms } = useAlarmActions()

  function deleteAlarms(task: Task) {
    const ofTask = alarms.filter(({ taskId }) => taskId === task.id)
    if (ofTask.length > 0) removeAlarms(ofTask)
  }
  const schedule = useSchedule()

  function hasCreations(kind: Creation["kind"]) {
    return choices.some((choice) => choice.kind === kind)
  }

  function askWhere(kind: Creation["kind"], placeholder: string) {
    return (task: Task) => ({
      placeholder,
      options: rankFor(task.projectId)
        .ranked.filter((choice) => choice.kind === kind)
        .map((choice) => ({
          value: attachedChoice(choice).id,
          label: choice.place,
          icon: <CreationIcon choice={choice} />,
        })),
    })
  }

  function createIn(task: Task, id: string) {
    const choice = choices.find((one) => attachedChoice(one).id === id)
    if (choice) attach({ taskId: task.id, choice })
  }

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
    ...(hasCreations("issue")
      ? [
          {
            code: "LI01",
            title: "Create an issue from the task",
            area: "Linear",
            icon: <ResourceIcon provider="linear" />,
            ask: askWhere("issue", "Choose a team..."),
            runOn: createIn,
          },
        ]
      : []),
    ...(hasCreations("worktree")
      ? [
          {
            code: "OR01",
            title: "Create a worktree from the task",
            area: "Orca",
            icon: <ResourceIcon provider="orca" />,
            keywords: "new branch checkout agent",
            ask: askWhere("worktree", "Choose a repository..."),
            runOn: createIn,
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
