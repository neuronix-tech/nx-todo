import { useAttachStore } from "@/features/integrations/store/attach-store"
import type { TaskTransaction } from "@/features/navigation/types/transaction"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { useOpenTask } from "@/features/tasks/hooks/use-open-task"
import { useDeleteTask } from "@/features/tasks/queries/use-delete-task"
import {
  useTaskDialogStore,
  type QuickPickerField,
} from "@/features/tasks/store/task-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import {
  IconAntennaBars5,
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
    title: "Set blocked by",
    field: "blockers",
    shortcut: "setBlockers",
    icon: IconLock,
  },
]

export function useTaskTransactions(): TaskTransaction[] {
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)
  const openAttach = useAttachStore((state) => state.openAttach)
  const { openTask } = useOpenTask()
  const { mutate: remove } = useDeleteTask()
  const { mutate: openResource } = useOpenResource()
  const { mutate: openAll } = useDesktopMutation(openTaskResources)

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
      area: "Tasks",
      icon: <FieldIcon />,
      shortcut,
      runOn: (task: { id: string }) => openQuickPicker(task.id, field),
    })),
    {
      code: "TA10",
      title: "Attach from your apps",
      area: "Tasks",
      icon: <IconPlugConnected />,
      shortcut: "attachLink",
      runOn: (task) => openAttach(task.id),
    },
    {
      code: "TA11",
      title: "Open its first app",
      area: "Tasks",
      icon: <IconExternalLink />,
      shortcut: "openFirstLink",
      runOn: (task) => {
        const [resource] = task.resources
        if (resource) openResource(resource.id)
      },
    },
    {
      code: "TA12",
      title: "Open all its apps",
      area: "Tasks",
      icon: <IconExternalLink />,
      shortcut: "openLinks",
      runOn: (task) => openAll(task.id),
    },
    {
      code: "TA13",
      title: "Delete task",
      area: "Tasks",
      icon: <IconTrash />,
      shortcut: "deleteTask",
      runOn: (task) => remove(task),
    },
  ]
}
