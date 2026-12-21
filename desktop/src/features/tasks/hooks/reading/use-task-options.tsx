import { useTasks } from "@/features/tasks/queries/use-tasks"
import { taskCode } from "@/features/tasks/utils/task-code"

import type { PickerOption } from "@/components/forms/option-list"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"

export function useTaskOptions(excludedIds: string[]): PickerOption[] {
  const { data: tasks = [] } = useTasks()
  const excluded = new Set(excludedIds)
  return tasks
    .filter(({ id }) => !excluded.has(id))
    .map((task) => ({
      value: task.id,
      label: `${taskCode(task)} ${task.title}`,
      icon: (
        <TaskProjectIcon
          task={task}
          fallback={<PriorityIcon priority={task.priority} />}
        />
      ),
    }))
}
