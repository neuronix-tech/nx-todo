import { addDays } from "date-fns"

import { useProjectOptions } from "@/features/projects/hooks/use-project-options"
import { useTagOptions } from "@/features/tags/hooks/use-tag-options"
import { PRIORITY_OPTIONS } from "@/features/tasks/constants/priority-options"
import { isPriority } from "@/features/tasks/constants/priorities"
import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import type { PropertyChange } from "@/features/tasks/types/property-change"
import { useStatusOptions } from "@/features/workflow/hooks/use-status-options"
import { toDateKey } from "@/lib/format/dates"
import type { Task } from "@/types/bindings/tasks"

import type { PickerOption } from "@/components/forms/option-list"
import { IconCalendar } from "@tabler/icons-react"

interface TaskValue extends PickerOption {
  field: string
  run: () => void
}

export function useTaskValues(tasks: Task[]): TaskValue[] {
  const { mutate } = useChangeTasks()
  const statuses = useStatusOptions()
  const projects = useProjectOptions()
  const tags = useTagOptions()
  if (tasks.length === 0) return []
  const today = new Date()

  function build(
    field: string,
    options: PickerOption[],
    toChange: (value: string) => PropertyChange | null
  ): TaskValue[] {
    return options.map((option) => ({
      ...option,
      field,
      run: () => {
        const change = toChange(option.value)
        if (change) mutate({ tasks, change })
      },
    }))
  }

  return [
    ...build("Status", statuses, (value) => ({ field: "statusId", value })),
    ...build("Priority", PRIORITY_OPTIONS, (value) =>
      isPriority(value) ? { field: "priority", value } : null
    ),
    ...build(
      "Due",
      [
        {
          value: toDateKey(today),
          label: "Due today",
          icon: <IconCalendar />,
        },
        {
          value: toDateKey(addDays(today, 1)),
          label: "Due tomorrow",
          icon: <IconCalendar />,
        },
      ],
      (value) => ({ field: "dueDate", value })
    ),
    ...build("Project", projects, (value) => ({ field: "projectId", value })),
    ...build("Tag", tags, (value) => ({ field: "addTag", value })),
  ]
}
