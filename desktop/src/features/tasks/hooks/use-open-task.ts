import { useCallback } from "react"
import { useNavigate } from "react-router"

import { pagePath, taskPath } from "@/features/navigation/utils/page-paths"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"

export function useOpenTask() {
  const navigate = useNavigate()

  const openTask = useCallback(
    (taskId: string) => {
      const { pathname } = window.location
      useTaskFocusStore.getState().focusTask(taskId)
      void navigate(taskPath(pathname, taskId), {
        replace: pathname.includes("/task/"),
      })
    },
    [navigate]
  )

  const closeTask = useCallback(
    () => void navigate(pagePath(window.location.pathname)),
    [navigate]
  )

  return { openTask, closeTask }
}
