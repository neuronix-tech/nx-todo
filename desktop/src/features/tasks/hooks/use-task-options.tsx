import { useTasks } from "@/features/tasks/queries/use-tasks"
import { taskCode } from "@/features/tasks/utils/task-code"

import type { PickerOption } from "@/components/forms/option-list"
import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"

export function useTaskOptions(taskId: string | null): PickerOption[] {
  const { data: tasks = [] } = useTasks()
  return tasks
    .filter((task) => task.id !== taskId)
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
