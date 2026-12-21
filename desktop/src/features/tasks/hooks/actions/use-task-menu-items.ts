import { SCHEDULE } from "@/features/integrations/hooks/use-schedule"
import { openableResources } from "@/features/resources/utils/app-resources"
import { TASK_MENU_FIELDS } from "@/features/tasks/constants/task-menu-actions"
import { useTaskActions } from "@/features/tasks/hooks/actions/use-task-actions"
import type { TaskMenuItem } from "@/features/tasks/types/task-menu-item"
import type { Task } from "@/types/bindings/tasks"

import {
  IconArrowMerge,
  IconClock,
  IconExternalLink,
  IconPlugConnected,
  IconTrash,
} from "@tabler/icons-react"

export function useTaskMenuItems(tasks: Task[]): TaskMenuItem[][] {
  const run = useTaskActions()
  const isSingle = tasks.length === 1
  const hasItems = tasks.some(
    ({ resources }) => openableResources(resources).length > 0
  )

  const fields: TaskMenuItem[] = TASK_MENU_FIELDS.map(
    ({ field, label, shortcut, icon }) => ({
      id: field,
      label,
      icon,
      shortcut,
      run: () => run.edit(tasks, field),
    })
  )
  const single: TaskMenuItem[] = isSingle
    ? [
        {
          id: "merge",
          label: "Merge with another task",
          icon: IconArrowMerge,
          shortcut: "mergeTask",
          run: () => run.edit(tasks, "merge"),
        },
        {
          id: "attach",
          label: "Link to an app",
          icon: IconPlugConnected,
          shortcut: "attachLink",
          run: () => run.attach(tasks),
        },
        ...(run.canSchedule
          ? [
              {
                id: "schedule",
                label: SCHEDULE,
                icon: IconClock,
                shortcut: "scheduleTask" as const,
                run: () => run.openSchedule(tasks),
              },
            ]
          : []),
      ]
    : []
  const linked: TaskMenuItem[] = hasItems
    ? [
        {
          id: "open",
          label: "Open linked items",
          icon: IconExternalLink,
          shortcut: "openLinks",
          run: () => run.openAllItems(tasks),
        },
      ]
    : []
  const removal: TaskMenuItem = {
    id: "delete",
    label: isSingle ? "Delete task" : "Delete tasks",
    icon: IconTrash,
    shortcut: "deleteTask",
    isDestructive: true,
    run: () => run.remove(tasks),
  }

  return [fields, [...single, ...linked], [removal]].filter(
    (group) => group.length > 0
  )
}
