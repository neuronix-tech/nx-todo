import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { taskCode } from "@/features/tasks/utils/task-code"
import type { Task } from "@/types/bindings/tasks"

import { PriorityIcon } from "@/features/tasks/components/badges/priority-icon"
import { TaskProjectIcon } from "@/features/tasks/components/badges/task-project-icon"

export function useAllTaskEntries(
  onSelect: (task: Task) => void
): PaletteEntry[] {
  const { data: tasks = [] } = useTasks()

  return tasks.map((task) => ({
    id: `find ${task.id}`,
    group: "Tasks",
    icon: (
      <TaskProjectIcon
        task={task}
        fallback={<PriorityIcon priority={task.priority} />}
      />
    ),
    title: task.title,
    code: taskCode(task),
    task,
    select: () => onSelect(task),
  }))
}
