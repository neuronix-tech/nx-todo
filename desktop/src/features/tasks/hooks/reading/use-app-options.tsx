import { useTasks } from "@/features/tasks/queries/use-tasks"
import { appLabel } from "@/features/tasks/utils/app-label"
import { NO_APP, taskApps } from "@/features/tasks/utils/task-apps"

import type { PickerOption } from "@/components/forms/option-list"
import { AppIcon } from "@/features/tasks/components/badges/app-icon"

const MAIN_APPS = ["orca", "linear", "github"]

export function useAppOptions(): PickerOption[] {
  const { data: tasks = [] } = useTasks()
  const others = [...new Set(tasks.flatMap(taskApps))]
    .filter((app) => app !== NO_APP && !MAIN_APPS.includes(app))
    .sort((a, b) => appLabel(a).localeCompare(appLabel(b)))

  return [...MAIN_APPS, ...others, NO_APP].map((app) => ({
    value: app,
    label: appLabel(app),
    icon: <AppIcon app={app} />,
  }))
}
