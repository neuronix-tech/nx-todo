import type { Ref } from "react"

import type { SuggestionHandle } from "@/features/editor/types/suggestion-handle"
import type { TaskChoice } from "@/features/focus/types/task-choice"
import { findTasks } from "@/features/focus/utils/find-tasks"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { taskCode } from "@/features/tasks/utils/task-code"
import { useStatuses } from "@/features/workflow/queries/use-statuses"

import { SuggestionList } from "@/features/editor/components/menus/suggestion-list"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"

interface TaskMenuListProps {
  query: string
  command: (choice: TaskChoice) => void
  ref?: Ref<SuggestionHandle>
}

export function TaskMenuList({ query, command, ref }: TaskMenuListProps) {
  const { data: tasks = [] } = useTasks()
  const { data: statuses = [] } = useStatuses()
  const found = findTasks(tasks, statuses, query)

  function handleChoose(taskId: string) {
    const task = found.find(({ id }) => id === taskId)
    if (task) command({ taskId, title: task.title })
  }

  return (
    <SuggestionList
      ref={ref}
      label="Tag a task"
      className="w-80"
      items={found.map((task) => ({
        id: task.id,
        label: task.title,
        detail: taskCode(task),
        icon: (
          <StatusIcon
            status={statuses.find(({ id }) => id === task.statusId)}
          />
        ),
      }))}
      onChoose={handleChoose}
    />
  )
}
