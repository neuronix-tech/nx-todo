import { useCallback } from "react"
import { useNavigate } from "react-router"

import { pagePath, taskPath } from "@/features/navigation/utils/page-paths"
import { useQuickViewStore } from "@/features/tasks/store/quick-view-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"

export function useOpenTask() {
  const navigate = useNavigate()

  const openTask = useCallback(
    (taskId: string) => {
      const { pathname } = window.location
      useTaskFocusStore.getState().focusFromKeyboard(taskId)
      useQuickViewStore.getState().close()
      void navigate(taskPath(pathname, taskId), {
        replace: pathname.includes("/task/"),
      })
    },
    [navigate]
  )

  const closeTask = useCallback(() => {
    const { pathname } = window.location
    const page = pagePath(pathname)
    if (page !== pathname) void navigate(page)
  }, [navigate])

  return { openTask, closeTask }
}
