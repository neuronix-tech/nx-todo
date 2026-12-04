import { useLocation } from "react-router"

import { isTaskList } from "@/features/navigation/utils/page-paths"
import { useOpenedTask } from "@/features/tasks/hooks/use-opened-task"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"

export function useCurrentTask() {
  const opened = useOpenedTask()
  const focusedId = useTaskFocusStore((state) => state.focusedTaskId)
  const isListOpen = isTaskList(useLocation().pathname)
  const focused = useTask(isListOpen ? focusedId : null)
  return opened ?? focused
}
