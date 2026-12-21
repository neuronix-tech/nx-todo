import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import type { QuickPickerField } from "@/features/tasks/store/task-dialog-store"

import {
  IconAlarmPlus,
  IconAntennaBars5,
  IconCalendar,
  IconCircleHalf2,
  IconFolder,
  IconLock,
  IconTag,
  type Icon,
} from "@tabler/icons-react"

interface TaskMenuField {
  field: QuickPickerField
  label: string
  shortcut: ShortcutAction
  icon: Icon
}

export const TASK_MENU_FIELDS: TaskMenuField[] = [
  {
    field: "status",
    label: "Status",
    shortcut: "setStatus",
    icon: IconCircleHalf2,
  },
  {
    field: "priority",
    label: "Priority",
    shortcut: "setPriority",
    icon: IconAntennaBars5,
  },
  { field: "tags", label: "Tags", shortcut: "setTags", icon: IconTag },
  {
    field: "project",
    label: "Project",
    shortcut: "setProject",
    icon: IconFolder,
  },
  {
    field: "dueDate",
    label: "Due date",
    shortcut: "setDueDate",
    icon: IconCalendar,
  },
  {
    field: "blockers",
    label: "Blocked by",
    shortcut: "setBlockers",
    icon: IconLock,
  },
  { field: "alarm", label: "Alarm", shortcut: "setAlarm", icon: IconAlarmPlus },
]
