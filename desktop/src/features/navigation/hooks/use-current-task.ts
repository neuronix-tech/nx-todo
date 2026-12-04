import { useLocation } from "react-router"

import { isTaskList } from "@/features/navigation/utils/page-paths"
import { useOpenedTask } from "@/features/tasks/hooks/use-opened-task"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useVisibleTasks } from "@/features/views/hooks/use-visible-tasks"

export function useCurrentTask() {
  const opened = useOpenedTask()
  const focusedId = useTaskFocusStore((state) => state.focusedTaskId)
  const isListOpen = isTaskList(useLocation().pathname)
  const { tasks } = useVisibleTasks()
  const isVisible = isListOpen && tasks.some(({ id }) => id === focusedId)
  const focused = useTask(isVisible ? focusedId : null)
  return opened ?? focused
}
